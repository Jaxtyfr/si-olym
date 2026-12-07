import { z } from 'zod';
import { envelopeSchema, ackPayloadSchema, tuningFrameSchema, systemStatusSchema, sessionStateSchema, motorStateSchema, pianoSchema, catalogEntrySchema, tuningHistoryRecordSchema, settingsStateSchema, stateSnapshotSchema, errorPayloadSchema } from './protocol';

export type LinkQuality = 'ok' | 'degraded' | 'down';

export interface PiClientHandlers {
  onMessage: (type: string, payload: unknown, raw: { id?: string; ts: number }) => void;
  onAck: (id: string, ack: { ok: boolean; error?: string; message?: string }) => void;
  onLinkChange: (quality: LinkQuality, latencyMs: number | null) => void;
  onStatusChange: (status: 'connected' | 'connecting' | 'disconnected' | 'error', detail?: string) => void;
}

// Client WebSocket conforme au contrat (PROTOCOL.md) : enveloppe {v,type,id,ts,payload},
// ack par id, ping de liaison, reconnexion exponentielle 1s -> 10s.
export class PiClient {
  private ws: WebSocket | null = null;
  private handlers: PiClientHandlers;
  private url = '';
  private autoReconnect = true;
  private reconnectAttempt = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private pendingAcks = new Map<string, { resolve: (ok: boolean, err?: string) => void; timer: ReturnType<typeof setTimeout> }>();
  private pendingPings: Array<{ id: string; sent: number }> = [];
  private lostPings = 0;
  private latencyMs: number | null = null;
  private manualClose = false;

  constructor(handlers: PiClientHandlers) {
    this.handlers = handlers;
  }

  connect(url: string, autoReconnect: boolean) {
    this.disconnect('restart');
    this.url = url;
    this.autoReconnect = autoReconnect;
    this.manualClose = false;
    this.open();
  }

  private open() {
    this.handlers.onStatusChange('connecting');
    try {
      this.ws = new WebSocket(this.url);
    } catch (e) {
      this.handlers.onStatusChange('error', 'URL invalide');
      this.scheduleReconnect();
      return;
    }
    this.ws.onopen = () => {
      this.reconnectAttempt = 0;
      this.lostPings = 0;
      this.handlers.onStatusChange('connected');
      this.startPing();
    };
    this.ws.onmessage = (event) => this.handleMessage(event.data);
    this.ws.onclose = () => {
      this.stopPing();
      this.ws = null;
      if (!this.manualClose) {
        this.handlers.onStatusChange('disconnected');
        this.scheduleReconnect();
      }
    };
    this.ws.onerror = () => {
      // onclose suit toujours ; on ne force pas l'état erreur ici
    };
  }

  private handleMessage(raw: unknown) {
    let json: unknown;
    try {
      json = JSON.parse(String(raw));
    } catch {
      return;
    }
    const env = envelopeSchema.safeParse(json);
    if (!env.success) return;
    const { type, id, payload, ts } = env.data;

    if (type === 'pong' && id) {
      const p = this.pendingPings.find((x) => x.id === id);
      if (p) {
        this.latencyMs = Date.now() - p.sent;
        this.pendingPings = this.pendingPings.filter((x) => x.id !== id);
      }
      this.evaluateLink();
      return;
    }
    if (type === 'ack' && id) {
      const parsed = ackPayloadSchema.safeParse(payload);
      const a = parsed.success ? parsed.data : { ok: false, error: 'bad_ack' };
      const p = this.pendingAcks.get(id);
      if (p) {
        clearTimeout(p.timer);
        this.pendingAcks.delete(id);
        p.resolve(a.ok, a.error);
      }
      this.handlers.onAck(id, a);
      return;
    }
    if (type === 'tuning.frame') {
      const p = tuningFrameSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'system.status') {
      const p = systemStatusSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'session.state') {
      const p = sessionStateSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'motor.state') {
      const p = motorStateSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'pianos.list' || type === 'piano.updated') {
      const arr = Array.isArray(payload) ? payload : [payload];
      const parsed = z.array(pianoSchema).safeParse(arr);
      if (parsed.success) this.handlers.onMessage(type, parsed.data, { id, ts });
      return;
    }
    if (type === 'catalog.results') {
      const p = z.array(catalogEntrySchema).safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'tuning.history') {
      const p = z.array(tuningHistoryRecordSchema).safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'settings.state') {
      const p = settingsStateSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'state.snapshot') {
      const p = stateSnapshotSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    if (type === 'error') {
      const p = errorPayloadSchema.safeParse(payload);
      if (p.success) this.handlers.onMessage(type, p.data, { id, ts });
      return;
    }
    this.handlers.onMessage(type, payload, { id, ts });
  }

  /** Envoie une requête, résout l'ack (true/false). Timeout 2 s. */
  send(type: string, payload: unknown): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        resolve(false);
        return;
      }
      const id = this.uuid();
      const env = { v: 1 as const, type, id, ts: Date.now(), payload };
      const timer = setTimeout(() => {
        this.pendingAcks.delete(id);
        resolve(false);
      }, 2000);
      this.pendingAcks.set(id, { resolve: (ok, err) => resolve(ok), timer });
      this.ws.send(JSON.stringify(env));
    });
  }

  sendFireAndForget(type: string, payload: unknown) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const id = this.uuid();
    this.ws.send(JSON.stringify({ v: 1, type, id, ts: Date.now(), payload }));
  }

  private startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      const id = this.uuid();
      this.pendingPings.push({ id, sent: Date.now() });
      this.sendFireAndForget('ping', {});
      // Les pings de plus de 5 s sont considérés perdus
      this.pendingPings = this.pendingPings.filter((p) => {
        if (Date.now() - p.sent > 5000) {
          this.lostPings++;
          return false;
        }
        return true;
      });
      this.evaluateLink();
    }, 2000);
  }

  private stopPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
  }

  private evaluateLink() {
    let q: LinkQuality = 'ok';
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || this.lostPings >= 3) q = 'down';
    else if (this.latencyMs === null || this.latencyMs > 150 || this.lostPings > 0) q = 'degraded';
    this.handlers.onLinkChange(q, this.latencyMs);
  }

  private scheduleReconnect() {
    if (!this.autoReconnect || this.manualClose) return;
    const delay = Math.min(10000, 1000 * Math.pow(2, this.reconnectAttempt));
    this.reconnectAttempt++;
    this.reconnectTimer = setTimeout(() => this.open(), delay);
  }

  /** Ferme la connexion et bloque la reconnexion tant que connect() n'est pas rappelé. */
  disconnect() {
    this.disconnect('manual');
  }

  private disconnect(mode: 'manual' | 'restart') {
    if (mode === 'manual') this.manualClose = true;
    this.stopPing();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    for (const [, p] of this.pendingAcks) {
      clearTimeout(p.timer);
      p.resolve(false);
    }
    this.pendingAcks.clear();
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    if (mode === 'manual') this.handlers.onStatusChange('disconnected');
  }

  private uuid(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
    return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}
