// Types du contrat WebSocket (source de vérité : PROTOCOL.md)
// Toutes les mesures viennent du Pi ; l'app ne calcule jamais de fréquence/cents.

export type NoteKey = string; // "A4", "C#3" (notation scientifique interne)

export type PianoType = 'queue' | 'droit';

export interface Piano {
  id: string;
  name: string;
  brand: string;
  model: string;
  type: PianoType;
  catalog_id?: string;
  last_tuning_date?: string; // ISO
  status: 'ready' | 'in_progress' | 'partial' | 'unavailable';
  total_strings: number;
  tuned_strings: number;
  notes_state: Record<string, 'todo' | 'tuned' | 'failed'>;
}

export interface CatalogEntry {
  brand: string;
  model: string;
  type: PianoType;
  catalog_id: string;
}

export interface Harmonic {
  n: number; // 1..6
  freq_hz: number | null;
  amp: number; // 0..1 normalisé
  share_pct?: number;
  inharmonicity_cents?: number;
}

export type TuningFrameStatus = 'in_tune' | 'flat' | 'sharp' | 'no_signal';
export type TuningFrameMode = 'listen' | 'session';

export interface TuningFrame {
  note: string; // "LA4" solfège français
  string_index: number;
  strings_in_note: number;
  f_target_hz: number;
  f_measured_hz: number;
  delta_hz: number;
  delta_cents: number;
  confidence: number; // 0..1
  status: TuningFrameStatus;
  mode: TuningFrameMode;
  harmonics: Harmonic[];
  input_level: number; // 0..1
}

export interface SystemStatus {
  microphone: string;
  signal_quality: 'good' | 'medium' | 'poor' | 'none';
  rpi_link: 'ok' | 'degraded' | 'down';
  motor: 'active' | 'idle' | 'error' | 'simulated';
  frequency_engine: 'active' | 'idle';
  latency_ms: number;
}

export type SessionStateValue = 'idle' | 'ready' | 'running' | 'paused' | 'stopped' | 'done' | 'error';

export interface HistoryEntry {
  note: string;
  freq_hz: number;
  final_delta_cents: number;
  result: 'ok' | 'warn' | 'fail';
  ts: number;
}

export interface SessionState {
  state: SessionStateValue;
  piano_id: string | null;
  current_note: string | null;
  current_string: number | null;
  tuned_count: number;
  remaining_count: number;
  total: number;
  percent: number; // 0..100
  history: HistoryEntry[];
}

export interface MotorState {
  manual_enabled: boolean;
  direction: 'cw' | 'ccw' | 'stopped';
  position_steps: number;
  simulated: boolean;
}

export interface TuningHistoryRecord {
  id: string;
  date: string; // ISO
  a4_hz: number;
  temperament: string;
  stretch_cents: number;
  piano_id: string;
}

export type SettingsState = {
  audio: {
    input_device: string;
    input_devices: string[];
    sample_rate: number;
    buffer_size: number;
  };
  detection: {
    min_confidence: number; // 0..100
    fft_size: number;
    smoothing: number; // 0..100
  };
  tuning: {
    a4_hz: number;
    temperament: string;
    temperaments: string[];
    stretch_cents: number;
  };
  motor: {
    steps_per_revolution: number;
    microsteps: number;
    invert_direction: boolean;
    steps_per_cent: number;
    max_correction_cents: number;
    max_speed: number; // pas/s
    acceleration: number; // pas/s²
  };
  limits: Record<string, number | string[]>;
};

export interface SessionPlan {
  total_strings: number;
  estimated_minutes?: number;
}

// ---- Enveloppe WebSocket ----

export type PiMessageType =
  | 'state.snapshot'
  | 'tuning.frame'
  | 'system.status'
  | 'session.state'
  | 'motor.state'
  | 'pianos.list'
  | 'piano.updated'
  | 'catalog.results'
  | 'tuning.history'
  | 'settings.state'
  | 'ack'
  | 'error'
  | 'pong';

export type AppMessageType =
  | 'piano.list'
  | 'piano.create'
  | 'piano.update'
  | 'piano.delete'
  | 'piano.select'
  | 'catalog.search'
  | 'tuning.history.get'
  | 'tuning.apply'
  | 'session.configure'
  | 'session.start'
  | 'session.pause'
  | 'session.resume'
  | 'session.stop'
  | 'session.next'
  | 'motor.manual'
  | 'motor.jog'
  | 'settings.get'
  | 'settings.update'
  | 'ping';

export interface WsEnvelope<T = unknown> {
  v: 1;
  type: string;
  id?: string;
  ts: number;
  payload: T;
}

export interface AckPayload {
  ok: boolean;
  error?: string;
  message?: string;
}
