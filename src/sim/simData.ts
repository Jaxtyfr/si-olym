// Données de simulation réalistes. Isolé dans src/sim/ pour être supprimé sans
// toucher au reste de l'app : le simulateur implémente le même contrat que le Pi.

const NOTE_FREQS: Record<string, number> = {
  C: 261.6255653005986, 'C#': 277.1826309768721, D: 293.6647679174076,
  'D#': 311.1269837220819, E: 329.6275569128699, F: 349.2282314330039,
  'F#': 369.9944227116344, G: 391.99543598174927, 'G#': 415.3046975799451,
  A: 440.0, 'A#': 466.1637615180899, B: 493.8833012561241,
};

export function noteFreq(key: string, a4 = 440): number {
  const m = /^([A-G])([#b])?(-?\d+)$/.exec(key);
  if (!m) return a4;
  const [, l, acc, oct] = m;
  let semi = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as Record<string, number>)[l];
  if (acc === '#') semi += 1;
  if (acc === 'b') semi -= 1;
  const n = semi + (parseInt(oct, 10) - 4) * 12 - 9; // écart de demi-tons depuis A4
  return a4 * Math.pow(2, n / 12);
}

export function makeId(): string {
  return 'sim-' + Math.random().toString(36).slice(2, 10);
}

export const SIM_PIANOS = [
  {
    id: 'piano-1', name: 'Salon de concert', brand: 'Steinway & Sons', model: 'Model D',
    type: 'queue' as const, catalog_id: 'steinway-d', last_tuning_date: '2024-01-15',
    status: 'ready' as const, total_strings: 230, tuned_strings: 0,
    notes_state: {} as Record<string, 'todo' | 'tuned' | 'failed'>,
  },
  {
    id: 'piano-2', name: 'Studio', brand: 'Yamaha', model: 'U3',
    type: 'droit' as const, catalog_id: 'yamaha-u3', last_tuning_date: '2024-03-02',
    status: 'partial' as const, total_strings: 215, tuned_strings: 48,
    notes_state: { A4: 'tuned', B4: 'tuned', C4: 'failed' } as Record<string, 'todo' | 'tuned' | 'failed'>,
  },
  {
    id: 'piano-3', name: 'Salle de répétition', brand: 'Pleyel', model: 'Grand Concert',
    type: 'queue' as const, catalog_id: 'pleyel-gc', last_tuning_date: '2023-11-20',
    status: 'ready' as const, total_strings: 228, tuned_strings: 0,
    notes_state: {} as Record<string, 'todo' | 'tuned' | 'failed'>,
  },
];

export const SIM_CATALOG = [
  { brand: 'Steinway & Sons', model: 'Model D', type: 'queue' as const, catalog_id: 'steinway-d' },
  { brand: 'Steinway & Sons', model: 'Model B', type: 'queue' as const, catalog_id: 'steinway-b' },
  { brand: 'Yamaha', model: 'U3', type: 'droit' as const, catalog_id: 'yamaha-u3' },
  { brand: 'Yamaha', model: 'C3', type: 'queue' as const, catalog_id: 'yamaha-c3' },
  { brand: 'Pleyel', model: 'Grand Concert', type: 'queue' as const, catalog_id: 'pleyel-gc' },
  { brand: 'Bösendorfer', model: 'Model 200', type: 'queue' as const, catalog_id: 'bosendorfer-200' },
  { brand: 'Petrof', model: 'P125 FI', type: 'droit' as const, catalog_id: 'petrof-p125' },
];

export const SIM_HISTORY = [
  { id: makeId(), date: '2024-01-15T10:30:00Z', a4_hz: 440, temperament: 'Tempérament égal', stretch_cents: 0, piano_id: 'piano-1' },
  { id: makeId(), date: '2024-03-02T14:00:00Z', a4_hz: 442, temperament: 'Tempérament égal', stretch_cents: 1.5, piano_id: 'piano-2' },
  { id: makeId(), date: '2023-11-20T09:15:00Z', a4_hz: 435, temperament: 'Tempérament mésotonique', stretch_cents: 0, piano_id: 'piano-3' },
];

export const SIM_SETTINGS = {
  audio: {
    input_device: 'Microphone intégré',
    input_devices: ['Microphone intégré', 'USB Audio CODEC', 'HAT Audio Injector'],
    sample_rate: 44100,
    buffer_size: 256,
  },
  detection: { min_confidence: 85, fft_size: 16384, smoothing: 50 },
  tuning: {
    a4_hz: 440,
    temperament: 'Tempérament égal',
    temperaments: ['Tempérament égal', 'Mésotonique', 'Kirnberger III', 'Werckmeister III'],
    stretch_cents: 0,
  },
  motor: {
    steps_per_revolution: 200,
    microsteps: 16,
    invert_direction: false,
    steps_per_cent: 3.2,
    max_correction_cents: 40,
    max_speed: 1000,
    acceleration: 500,
  },
  limits: { fft_sizes: [4096, 8192, 16384, 32768, 65536], buffer_sizes: [128, 256, 512, 1024, 2048, 4096] },
};
