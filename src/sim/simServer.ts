// Faux serveur Pi : même interface que le client réel (connect/disconnect/send/onMessage).
// Simule tuning.frame, session.state, system.status, motor.state, pianos, catalogue,
// historique d'accordage et réglages. Aucun calcul réel de hauteur : on génère des
// frames plausibles comme le ferait le Pi.

import { SIM_CATALOG, SIM_HISTORY, SIM_PIANOS, SIM_SETTINGS, makeId, noteFreq } from './simData';
import type { AckPayload, HistoryEntry, MotorState, SessionState, SystemStatus, TuningFrame, TuningHistoryRecord } from '../lib/types';

export interface SimHandlers {
  onMessage: (type: string, payload: unknown) => void;
  onAck: (id: string, ack: AckPayload) => void;
  onStatusChange: (status: 'connected' | 'connecting' | 'disconnected' | 'error', detail?: string) => void;
}

const SESSION_NOTES = ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'];

export class SimServer {
  private handlers: SimHandlers;
  private running = false;
  private timers: Array<ReturnType<typeof setInterval>> = [];
  private tunings: TuningHistoryRecord[] = [...SIM_HISTORY];
  private pianos = SIM_PIANOS.map((p) => ({ ...p }));
  private selectedPianoId: string | null = null;
  private appliedTuning: { mode: string; a4_hz: number } | null = null;
  private session: SessionState = {
    state: 'idle', piano_id: null, current_note: null, current_string: null,
    tuned_count: 0, remaining_count: 0, total: 0, percent: 0, history: [],
  };
  private sessionPlan: { first: string; last: string; direction: string; stretch: boolean; inharmonic: boolean; selected?: string[] } = {
    first: 'A4', last: 'C7', direction: 'low_to_high', stretch: true, inharmonic: false,
  };
  private sessionNoteIdx = 0;
  private drift = 0;
  private motor: MotorState = { manual_enabled: false, direction: 'stopped', position_steps: 0, simulated: true };
  private system: SystemStatus = {
    microphone: 'Microphone intégré', signal_quality: 'good', rpi_link: 'ok',
    motor: 'simulated', frequency_engine: 'active', latency_ms: 12,
  };

  constructor(handlers: SimHandlers) {
    this.handlers = handlers;
  }

  connect() {
    this.running = true;
    this.handlers.onStatusChange('connected');
    // state.snapshot
    this.push('state.snapshot', {
      session: this.session,
      selected_piano: this.pianos.find((p) => p.id === this.selectedPianoId) ?? null,
      system: this.system,
      motor: this.motor,
      settings: SIM_SETTINGS,
      pianos: this.pianos,
      software_version: 'sim-1.0.0',
    });
    this.push('pianos.list', this.pianos);
    this.push('settings.state', SIM_SETTINGS);
    this.startStreams();
  }

  disconnect() {
    this.running = false;
    this.timers.forEach(clearInterval);
    this.timers = [];
    this.handlers.onStatusChange('disconnected');
  }

  send(type: string, payload: any, id?: string): boolean {
    // Répond toujours par un ack, puis pousse les changements d'état.
    const ack = (ok: boolean, error?: string) => {
      if (id) this.handlers.onAck(id, { ok, error, message: error ? 'Voir la documentation' : undefined });
    };
    switch (type) {
      case 'ping':
        return true;
      case 'piano.list':
        this.push('pianos.list', this.pianos);
        ack(true);
        return true;
      case 'piano.create': {
        const np = {
          id: makeId(), name: String(payload?.name ?? 'Nouveau piano'),
          brand: String(payload?.brand ?? ''), model: String(payload?.model ?? ''),
          type: payload?.type === 'droit' ? 'droit' as const : 'queue' as const,
          catalog_id: payload?.catalog_id, last_tuning_date: payload?.last_tuning_date,
          status: 'ready' as const, total_strings: payload?.type === 'droit' ? 215 : 230,
          tuned_strings: 0, notes_state: {},
        };
        this.pianos.push(np);
        this.push('pianos.list', this.pianos);
        this.push('piano.updated', np);
        ack(true);
        return true;
      }
      case 'piano.update': {
        const p = this.pianos.find((x) => x.id === payload?.id);
        if (p) Object.assign(p, payload.changes ?? {});
        this.push('pianos.list', this.pianos);
        ack(p ? true : false, p ? undefined : 'not_found');
        return true;
      }
      case 'piano.delete': {
        this.pianos = this.pianos.filter((x) => x.id !== payload?.id);
        this.push('pianos.list', this.pianos);
        ack(true);
        return true;
      }
      case 'piano.select': {
        this.selectedPianoId = payload?.id ?? null;
        const p = this.pianos.find((x) => x.id === this.selectedPianoId) ?? null;
        this.push('piano.updated', p);
        ack(true);
        return true;
      }
      case 'catalog.search': {
        const q = String(payload?.query ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const results = SIM_CATALOG.filter((c) =>
          (c.brand + ' ' + c.model).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q),
        );
        this.push('catalog.results', results);
        ack(true);
        return true;
      }
      case 'tuning.history.get':
        this.push('tuning.history', this.tunings);
        ack(true);
        return true;
      case 'tuning.apply': {
        const mode = String(payload?.mode ?? 'standard');
        const a4 = mode === 'custom' ? Number(payload?.a4_hz ?? 440) : mode === 'history' ? (this.tunings.find((t) => t.id === payload?.history_id)?.a4_hz ?? 440) : 440;
        this.appliedTuning = { mode, a4_hz: a4 };
        this.push('ack', { ok: true });
        if (id) this.handlers.onAck(id, { ok: true });
        this.push('settings.state', { ...SIM_SETTINGS, tuning: { ...SIM_SETTINGS.tuning, a4_hz: a4 } });
        return true;
      }
      case 'session.configure': {
        this.sessionPlan = { ...this.sessionPlan, ...(payload ?? {}) };
        const plan = { total_strings: this.computeTotal(), estimated_minutes: Math.round(this.computeTotal() * 1.8) };
        this.push('ack', { ok: true });
        if (id) this.handlers.onAck(id, { ok: true });
        this.push('session.plan', plan);
        return true;
      }
      case 'session.start': {
        if (!this.appliedTuning) { ack(false, 'no_tuning_applied'); return false; }
        this.session = {
          ...this.session, state: 'running', piano_id: this.selectedPianoId,
          current_note: SESSION_NOTES[0], current_string: 1, total: this.computeTotal(),
          tuned_count: 0, remaining_count: this.computeTotal(), percent: 0,
        };
        this.sessionNoteIdx = 0;
        this.drift = (Math.random() - 0.5) * 8;
        this.push('session.state', this.session);
        ack(true);
        return true;
      }
      case 'session.pause':
        if (this.session.state === 'running') {
          this.session = { ...this.session, state: 'paused' };
          this.push('session.state', this.session);
        }
        ack(true);
        return true;
      case 'session.resume':
        if (this.session.state === 'paused') {
          this.session = { ...this.session, state: 'running' };
          this.push('session.state', this.session);
        }
        ack(true);
        return true;
      case 'session.stop':
        this.session = { ...this.session, state: 'stopped' };
        this.push('session.state', this.session);
        ack(true);
        return true;
      case 'session.next': {
        if (this.session.state !== 'running') { ack(true); return true; }
        // Termine la corde en cours, passe à la suivante
        const done: HistoryEntry = {
          note: this.session.current_note ?? 'LA4', freq_hz: noteFreq('A4'),
          final_delta_cents: +(Math.random() * 1.2 - 0.3).toFixed(1),
          result: Math.random() > 0.15 ? 'ok' : 'warn', ts: Date.now(),
        };
        this.session = {
          ...this.session,
          history: [done, ...this.session.history].slice(0, 10),
          tuned_count: Math.min(this.session.total, this.session.tuned_count + 1),
          remaining_count: Math.max(0, this.session.remaining_count - 1),
        };
        if (this.session.tuned_count >= this.session.total && this.session.total > 0) {
          this.session.percent = 100;
          this.session.state = 'done';
          this.session.current_note = null;
        } else {
          this.sessionNoteIdx = (this.sessionNoteIdx + 1) % SESSION_NOTES.length;
          this.session.current_note = SESSION_NOTES[this.sessionNoteIdx];
          this.session.current_string = 1;
          this.session.percent = this.session.total > 0 ? Math.round((this.session.tuned_count / this.session.total) * 100) : 0;
        }
        this.drift = (Math.random() - 0.5) * 6;
        this.push('session.state', this.session);
        ack(true);
        return true;
      }
      case 'motor.manual':
        this.motor = { ...this.motor, manual_enabled: !!payload?.enabled };
        this.push('motor.state', this.motor);
        ack(true);
        return true;
      case 'motor.jog': {
        const dir = String(payload?.direction ?? 'stop');
        if (dir === 'stop') this.motor = { ...this.motor, direction: 'stopped' };
        else this.motor = { ...this.motor, direction: dir === 'ccw' ? 'ccw' : 'cw' };
        this.push('motor.state', this.motor);
        ack(true);
        return true;
      }
      case 'settings.get':
        this.push('settings.state', SIM_SETTINGS);
        ack(true);
        return true;
      case 'settings.update': {
        // Fusionne superficiellement et renvoie l'état
        const merged = { ...SIM_SETTINGS };
        if (payload?.audio) merged.audio = { ...merged.audio, ...payload.audio };
        if (payload?.detection) merged.detection = { ...merged.detection, ...payload.detection };
        if (payload?.tuning) merged.tuning = { ...merged.tuning, ...payload.tuning };
        if (payload?.motor) merged.motor = { ...merged.motor, ...payload.motor };
        Object.assign(SIM_SETTINGS, merged);
        this.push('settings.state', merged);
        ack(true);
        return true;
      }
      default:
        ack(true);
        return true;
    }
  }

  private computeTotal(): number {
    // Approximation : ~3 cordes par note sur une octave 88 touches → 1 à 3 cordes.
    const first = this.sessionPlan.first;
    const last = this.sessionPlan.last;
    const m1 = /^([A-G]#?)(\d+)$/.exec(first);
    const m2 = /^([A-G]#?)(\d+)$/.exec(last);
    if (!m1 || !m2) return 20;
    const semis = (k: string) => {
      const m = /^([A-G])(#?)(\d+)$/.exec(k)!;
      return ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[m[1]] + (m[2] ? 1 : 0) + parseInt(m[3], 10) * 12;
    };
    const a = semis(first);
    const b = semis(last);
    if (a === b) return 3;
    const notes = Math.abs(b - a) + 1;
    return notes * 3;
  }

  private push(type: string, payload: unknown) {
    this.handlers.onMessage(type, payload);
  }

  private startStreams() {
    // tuning.frame ~12 Hz
    this.timers.push(setInterval(() => {
      if (!this.running) return;
      const inSession = this.session.state === 'running';
      const noteKey = inSession ? (this.session.current_note ?? 'A4') : 'A4';
      const fTarget = noteFreq(noteKey, this.appliedTuning?.a4_hz ?? 440);
      // Dérive vers la cible en session, bruit léger sinon
      if (inSession) this.drift = this.drift * 0.88;
      else this.drift = (Math.random() - 0.5) * 1.5;
      const fMeasured = fTarget + this.drift + (Math.random() - 0.5) * 0.15;
      const deltaHz = fMeasured - fTarget;
      const deltaCents = 1200 * Math.log2(fMeasured / fTarget);
      const abs = Math.abs(deltaCents);
      const confidence = 0.75 + Math.random() * 0.25;
      const harmonics = Array.from({ length: 6 }, (_, i) => {
        const n = i + 1;
        const inharm = 1 + (n * (n - 1)) * 0.00008; // légère inharmonicité
        const amp = Math.max(0.02, 1 - i * 0.17) * (0.9 + Math.random() * 0.2);
        return { n, freq_hz: fMeasured * n * inharm, amp: Math.min(1, amp), share_pct: Math.round(Math.max(2, 40 - i * 7)) };
      });
      const status = abs < 2 ? 'in_tune' : deltaCents < 0 ? 'flat' : 'sharp';
      const frame: TuningFrame = {
        note: noteKey, string_index: this.session.current_string ?? 1, strings_in_note: 3,
        f_target_hz: +fTarget.toFixed(2), f_measured_hz: +fMeasured.toFixed(2),
        delta_hz: +deltaHz.toFixed(2), delta_cents: +deltaCents.toFixed(1),
        confidence: +confidence.toFixed(2), status, mode: inSession ? 'session' : 'listen',
        harmonics, input_level: 0.3 + Math.random() * 0.5,
      };
      // La simulation ne traduit pas la note : l'app le fait via format.ts (noteToFrench).
      this.push('tuning.frame', frame);
    }, 80));

    // system.status 1 Hz
    this.timers.push(setInterval(() => {
      if (!this.running) return;
      this.push('system.status', { ...this.system, latency_ms: 10 + Math.round(Math.random() * 8) });
    }, 1000));

    // session.state 1 Hz (progression vivante en running)
    this.timers.push(setInterval(() => {
      if (!this.running) return;
      if (this.session.state === 'running' && this.session.total > 0) {
        this.session.percent = Math.min(100, Math.round((this.session.tuned_count / this.session.total) * 100));
        this.push('session.state', this.session);
      } else {
        this.push('session.state', this.session);
      }
    }, 1000));

    // motor.state sur changement (on simule un jog qui avance)
    this.timers.push(setInterval(() => {
      if (!this.running) return;
      if (this.motor.direction !== 'stopped') {
        const d = this.motor.direction === 'cw' ? 12 : -12;
        this.motor = { ...this.motor, position_steps: this.motor.position_steps + d };
      }
      this.push('motor.state', this.motor);
    }, 300));
  }
}
