import { z } from 'zod';

export const harmonicSchema = z.object({
  n: z.number().int().min(1).max(6),
  freq_hz: z.number().nullable(),
  amp: z.number().min(0).max(1),
  share_pct: z.number().optional(),
  inharmonicity_cents: z.number().optional(),
});

export const tuningFrameSchema = z.object({
  note: z.string(),
  string_index: z.number().int(),
  strings_in_note: z.number().int(),
  f_target_hz: z.number(),
  f_measured_hz: z.number(),
  delta_hz: z.number(),
  delta_cents: z.number(),
  confidence: z.number().min(0).max(1),
  status: z.enum(['in_tune', 'flat', 'sharp', 'no_signal']),
  mode: z.enum(['listen', 'session']),
  harmonics: z.array(harmonicSchema),
  input_level: z.number().min(0).max(1),
  // Grandeurs brutes du Pi (noms Python). Optionnelles : si absentes, l'app ne les affiche pas.
  F0_yin: z.number().optional(),       // fondamentale estimée par YIN (Hz)
  F_fit: z.number().optional(),        // fondamentale par ajustement des partiels (Hz)
  B_est: z.number().optional(),        // inharmonicité estimée
  B_fft: z.number().optional(),        // inharmonicité FFT
  tau_f: z.number().optional(),        // retard interpolé YIN (échantillons)
  f_fft: z.array(z.number()).optional(), // fréquences des partiels FFT (Hz)
  f_yin: z.array(z.number()).optional(), // fréquences des partiels YIN (Hz)
});

export const systemStatusSchema = z.object({
  microphone: z.string(),
  signal_quality: z.enum(['good', 'medium', 'poor', 'none']),
  rpi_link: z.enum(['ok', 'degraded', 'down']),
  motor: z.enum(['active', 'idle', 'error', 'simulated']),
  frequency_engine: z.enum(['active', 'idle']),
  latency_ms: z.number(),
});

export const historyEntrySchema = z.object({
  note: z.string(),
  freq_hz: z.number(),
  final_delta_cents: z.number(),
  result: z.enum(['ok', 'warn', 'fail']),
  ts: z.number(),
});

export const sessionStateSchema = z.object({
  state: z.enum(['idle', 'ready', 'running', 'paused', 'stopped', 'done', 'error']),
  piano_id: z.string().nullable(),
  current_note: z.string().nullable(),
  current_string: z.number().nullable(),
  tuned_count: z.number().int(),
  remaining_count: z.number().int(),
  total: z.number().int(),
  percent: z.number(),
  history: z.array(historyEntrySchema),
});

export const motorStateSchema = z.object({
  manual_enabled: z.boolean(),
  direction: z.enum(['cw', 'ccw', 'stopped']),
  position_steps: z.number(),
  simulated: z.boolean(),
});

export const pianoSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string(),
  model: z.string(),
  type: z.enum(['queue', 'droit']),
  catalog_id: z.string().optional(),
  last_tuning_date: z.string().optional(),
  status: z.enum(['ready', 'in_progress', 'partial', 'unavailable']),
  total_strings: z.number().int(),
  tuned_strings: z.number().int(),
  notes_state: z.record(z.enum(['todo', 'tuned', 'failed'])),
});

export const catalogEntrySchema = z.object({
  brand: z.string(),
  model: z.string(),
  type: z.enum(['queue', 'droit']),
  catalog_id: z.string(),
});

export const tuningHistoryRecordSchema = z.object({
  id: z.string(),
  date: z.string(),
  a4_hz: z.number(),
  temperament: z.string(),
  stretch_cents: z.number(),
  piano_id: z.string(),
});

export const settingsStateSchema = z.object({
  audio: z.object({
    input_device: z.string(),
    input_devices: z.array(z.string()),
    sample_rate: z.number(),
    buffer_size: z.number(),
  }),
  detection: z.object({
    min_confidence: z.number(),
    fft_size: z.number(),
    smoothing: z.number(),
    // Variables du code Python (DSP côté Pi)
    fs: z.number(),                    // fréquence d'échantillonnage (Hz)
    fmin: z.number(),                  // YIN : fréquence min de recherche (Hz)
    fmax: z.number(),                  // YIN : fréquence max de recherche (Hz)
    YIN_FMIN: z.number(),              // limite basse YIN (Hz)
    YIN_FMAX: z.number(),              // limite haute YIN (Hz)
    f_c: z.number(),                   // coupure du passe-bas (Hz)
    U: z.number().int(),               // facteur de suréchantillonnage
    f0: z.number().optional(),         // fondamentale de référence (Hz)
    f1: z.number().optional(),         // 2e composante de référence (Hz)
    ecart: z.number().optional(),      // f1 - f0 (Hz)
    B_db: z.number().optional(),       // inharmonicité base de données
    B: z.number().optional(),          // inharmonicité modèle
    B_est: z.number().optional(),      // inharmonicité estimée
  }),
  tuning: z.object({
    a4_hz: z.number(),
    temperament: z.string(),
    temperaments: z.array(z.string()),
    stretch_cents: z.number(),
  }),
  motor: z.object({
    steps_per_revolution: z.number(),
    microsteps: z.number(),
    invert_direction: z.boolean(),
    steps_per_cent: z.number(),
    max_correction_cents: z.number(),
    max_speed: z.number(),
    acceleration: z.number(),
  }),
  limits: z.record(z.union([z.number(), z.array(z.string())])),
});

export const stateSnapshotSchema = z.object({
  session: sessionStateSchema.nullable(),
  selected_piano: pianoSchema.nullable(),
  system: systemStatusSchema.nullable(),
  motor: motorStateSchema.nullable(),
  settings: settingsStateSchema.nullable(),
  pianos: z.array(pianoSchema).nullable(),
  software_version: z.string().optional(),
});

export const ackPayloadSchema = z.object({
  ok: z.boolean(),
  error: z.string().optional(),
  message: z.string().optional(),
});

export const errorPayloadSchema = z.object({
  code: z.string(),
  message: z.string(),
  severity: z.enum(['info', 'warn', 'error']),
});

export const envelopeSchema = z.object({
  v: z.literal(1),
  type: z.string(),
  id: z.string().optional(),
  ts: z.number(),
  payload: z.unknown(),
});

export type StateSnapshot = z.infer<typeof stateSnapshotSchema>;
