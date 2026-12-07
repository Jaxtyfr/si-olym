// Service unifié : choisit le client WebSocket réel ou le simulateur,
// et alimente tous les stores Zustand. L'app n'a qu'une seule source de vérité.

import { PiClient } from './piClient';
import { SimServer } from '../sim/simServer';
import { useConnectionStore } from '../stores/connectionStore';
import { useTuningStore } from '../stores/tuningStore';
import { useSessionStore } from '../stores/sessionStore';
import { usePianosStore } from '../stores/pianosStore';
import { useMotorStore } from '../stores/motorStore';
import { useSettingsStore } from '../stores/settingsStore';
import { noteFromFrench } from './format';
import type { AckPayload, Piano, SessionState, StateSnapshot, SystemStatus, MotorState, SettingsState, TuningFrame, CatalogEntry, TuningHistoryRecord } from './types';

type Mode = 'simulation' | 'real';

const stores = {
  connection: useConnectionStore,
  tuning: useTuningStore,
  session: useSessionStore,
  pianos: usePianosStore,
  motor: useMotorStore,
  settings: useSettingsStore,
};

function handleMessage(type: string, payload: unknown) {
  switch (type) {
    case 'tuning.frame':
      useTuningStore.getState().set(payload as TuningFrame, true);
      break;
    case 'system.status': {
      const s = payload as SystemStatus;
      useConnectionStore.getState().set({ link: s.rpi_link, latencyMs: s.latency_ms });
      break;
    }
    case 'session.state':
      useSessionStore.getState().setSession(payload as SessionState);
      break;
    case 'motor.state':
      useMotorStore.getState().set(payload as MotorState);
      break;
    case 'pianos.list':
      usePianosStore.getState().set({ pianos: payload as Piano[] });
      break;
    case 'piano.updated': {
      const p = payload as Piano | null;
      if (p) {
        const st = usePianosStore.getState();
        st.set({ pianos: st.pianos.some((x) => x.id === p.id) ? st.pianos.map((x) => (x.id === p.id ? p : x)) : [...st.pianos, p], selectedId: p.id });
      } else {
        usePianosStore.getState().set({ selectedId: null });
      }
      break;
    }
    case 'catalog.results':
      usePianosStore.getState().set({ catalogResults: payload as CatalogEntry[] });
      break;
    case 'tuning.history':
      usePianosStore.getState().set({ history: payload as TuningHistoryRecord[] });
      break;
    case 'settings.state':
      useSettingsStore.getState().setPi(payload as SettingsState);
      break;
    case 'state.snapshot': {
      const snap = payload as StateSnapshot;
      if (snap.session) useSessionStore.getState().setSession(snap.session);
      if (snap.system) useConnectionStore.getState().set({ link: snap.system.rpi_link, latencyMs: snap.system.latency_ms });
      if (snap.motor) useMotorStore.getState().set(snap.motor);
      if (snap.settings) useSettingsStore.getState().setPi(snap.settings);
      if (snap.pianos) usePianosStore.getState().set({ pianos: snap.pianos });
      if (snap.selected_piano) usePianosStore.getState().set({ selectedId: snap.selected_piano.id });
      break;
    }
    case 'error':
      // affiché par les widgets via abonnement
      break;
    default:
      break;
  }
}

class PiService {
  private mode: Mode = 'simulation';
  private client: PiClient | null = null;
  private sim: SimServer | null = null;

  private makeClient(): PiClient {
    return new PiClient({
      onMessage: (t, p) => handleMessage(t, p),
      onAck: (id, ack) => { /* géré par les promesses du client */ },
      onLinkChange: (q, lat) => useConnectionStore.getState().set({ link: q, latencyMs: lat }),
      onStatusChange: (status, detail) => {
        const prev = useConnectionStore.getState().status;
        if (status === 'connected' && prev !== 'connected') {
          useConnectionStore.getState().set({ status, detail: undefined, lastConnected: new Date().toISOString() });
        } else {
          useConnectionStore.getState().set({ status, detail });
        }
      },
    });
  }

  getMode(): Mode { return this.mode; }

  isSimulation(): boolean { return this.mode === 'simulation'; }

  isSimulationActive(): boolean {
    return this.mode === 'simulation' && useConnectionStore.getState().status === 'connected';
  }

  start() {
    const { local } = useSettingsStore.getState();
    this.stop();
    if (this.mode === 'simulation') {
      this.sim = new SimServer({
        onMessage: (t, p) => handleMessage(t, p),
        onAck: () => {},
        onStatusChange: (s, d) => {
          useConnectionStore.getState().set({ status: s, detail: d, ...(s === 'connected' ? { lastConnected: new Date().toISOString() } : {}) });
        },
      });
      useConnectionStore.getState().set({ simulation: true });
      this.sim.connect();
    } else {
      const url = 'ws://' + local.ip + ':' + local.port + '/ws';
      this.client = this.makeClient();
      useConnectionStore.getState().set({ simulation: false });
      this.client.connect(url, local.autoReconnect);
    }
  }

  stop() {
    if (this.sim) { this.sim.disconnect(); this.sim = null; }
    if (this.client) { this.client.disconnect(); this.client = null; }
    useTuningStore.getState().set(null, false);
    useConnectionStore.getState().set({ link: 'down', latencyMs: null });
  }

  setMode(mode: Mode) {
    this.mode = mode;
    this.start();
  }

  async send(type: string, payload?: unknown): Promise<boolean> {
    if (this.sim) {
      // Sim ack latency
      await new Promise((r) => setTimeout(r, 60));
      return this.sim.send(type, payload, 'sim-' + Math.random().toString(36).slice(2));
    }
    if (this.client) return this.client.send(type, payload ?? {});
    return false;
  }

  selectPiano(id: string | null) { return this.send('piano.select', { id }); }

  /** Envoie piano.select en interne en conservant l'identifiant du piano côté app. */
  applyPianoSelection(p: Piano | null) {
    const st = usePianosStore.getState();
    st.set({ selectedId: p?.id ?? null });
    return this.send('piano.select', { id: p?.id ?? null });
  }

  /** Convertit les notes FR en interne pour le Pi (notation scientifique). */
  configureSession(cfg: { first_note: string; last_note: string; scope: 'full' | 'partial'; selected_notes?: string[]; direction: 'low_to_high' | 'high_to_low'; stretch_correction: boolean; inharmonic_correction: boolean }) {
    return this.send('session.configure', {
      ...cfg,
      first_note: noteFromFrench(cfg.first_note),
      last_note: noteFromFrench(cfg.last_note),
      ...(cfg.selected_notes ? { selected_notes: cfg.selected_notes.map(noteFromFrench) } : {}),
    });
  }
}

export const piService = new PiService();
