// Formatage unique des nombres et conversion de notes.
// - Grand affichage du cadran : format local (virgule française).
// - Valeurs monospace : point décimal pour aligner les colonnes.
// - Signe négatif : vrai moins U+2212.

const MINUS = '\u2212';

export function formatLocal(value: number, decimals = 2): string {
  return value
    .toFixed(decimals)
    .replace('-', MINUS)
    .replace('.', ',');
}

export function formatMono(value: number, decimals = 2): string {
  const s = value.toFixed(decimals);
  return (s.startsWith('-') ? MINUS + s.slice(1) : s);
}

export function formatSignedMono(value: number, decimals = 1): string {
  const s = formatMono(Math.abs(value), decimals);
  if (value > 0) return '+' + s;
  if (value < 0) return s; // formatMono insère déjà U+2212
  return s;
}

// Conversion unique note scientifique <-> solfège français.
const TO_FR: Record<string, string> = {
  C: 'DO', 'C#': 'DO\u266f', D: 'RE', 'D#': 'RE\u266f', E: 'MI', F: 'FA',
  'F#': 'FA\u266f', G: 'SOL', 'G#': 'SOL\u266f', A: 'LA', 'A#': 'LA\u266f', B: 'SI',
};
const FROM_FR: Record<string, string> = Object.fromEntries(
  Object.entries(TO_FR).map(([en, fr]) => [fr.replace('\u266f', '#'), en]),
);

/** "A4" -> "LA4", "C#3" -> "DO♯3", "Bb3" -> "SI♭3" (bémols acceptés en entrée). */
export function noteToFrench(key: string): string {
  const m = /^([A-G])([#b])?(-?\d+)$/.exec(key);
  if (!m) return key;
  const [, letter, accidental, octave] = m;
  const acc = accidental === 'b' ? '\u266d' : accidental === '#' ? '\u266f' : '';
  const base = accidental === 'b'
    ? ({ Db: 'DO\u266f', Eb: 'RE\u266f', Gb: 'SOL\u266f', Ab: 'LA\u266f', Bb: 'SI\u266d' } as Record<string, string>)[letter + 'b'] ?? letter
    : TO_FR[letter];
  return base.replace('\u266f', '\u266f').replace('\u266d', '\u266d') + acc.replace('\u266f', '\u266f') + octave;
}

/** "LA4" / "DO♯4" / "SI♭3" -> "A4" / "C#4" / "Bb3". */
export function noteFromFrench(display: string): string {
  const m = /^([A-Z]+)([\u266f\u266d#b]?)(-?\d+)$/.exec(display);
  if (!m) return display;
  const [, name, acc, octave] = m;
  const flatMap: Record<string, string> = {
    'DO\u266f': 'C#', 'RE\u266f': 'D#', 'FA\u266f': 'F#', 'SOL\u266f': 'G#', 'LA\u266f': 'A#',
    'RE\u266d': 'C#', 'MI\u266d': 'D#', 'SOL\u266d': 'F#', 'LA\u266d': 'G#', 'SI\u266d': 'A#',
  };
  const sharpMap: Record<string, string> = {
    DO: 'C', 'DO\u266f': 'C#', RE: 'D', 'RE\u266f': 'D#', MI: 'E', FA: 'F',
    'FA\u266f': 'F#', SOL: 'G', 'SOL\u266f': 'G#', LA: 'A', 'LA\u266f': 'A#', SI: 'B',
  };
  const key = name + acc;
  const en = sharpMap[key] ?? flatMap[key];
  return en ? en + octave : display;
}

/** Liste des notes de LA0 à DO8, montante. */
export function allNotes(): string[] {
  const order = ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#'];
  const out: string[] = [];
  for (let oct = 0; oct <= 8; oct++) {
    for (const n of order) {
      const key = n + oct;
      if (key === 'A0') out.push(key);
      else if (oct === 0) continue;
      else out.push(key);
      if (key === 'C8') return out;
    }
  }
  return out;
}

export function relativeAge(ts: number, now: number = Date.now()): string {
  const s = Math.max(0, Math.floor((now - ts) / 1000));
  if (s < 10) return 'À l\u2019instant';
  if (s < 60) return 'Il y a ' + s + ' s';
  const m = Math.floor(s / 60);
  if (m < 60) return 'Il y a ' + m + ' min';
  const h = Math.floor(m / 60);
  if (h < 24) return 'Il y a ' + h + ' h';
  const d = Math.floor(h / 24);
  return 'Il y a ' + d + ' j';
}
