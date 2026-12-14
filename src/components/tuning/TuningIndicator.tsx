import * as React from 'react';
import { useTuningStore } from '@/stores/tuningStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatLocal, formatMono, formatSignedMono } from '@/lib/format';
import { cn } from '@/lib/utils';

const MAX_CENTS = 25;
const SWEEP = 135; // degrés de part et d'autre du 0 (270° total)

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const sweep = a1 > a0 ? 1 : 0;
  return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${r} ${r} 0 ${large} ${sweep} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

export function TuningIndicator({ className }: { className?: string }) {
  const frame = useTuningStore((s) => s.frame);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const { local } = useSettingsStore();
  const [unit, setUnit] = React.useState<'hz' | 'ct'>('hz');
  const [pressTimer, setPressTimer] = React.useState<ReturnType<typeof setTimeout> | null>(null);

  const status = 'no_signal'; // hors connexion : aucune valeur affichée
  const statusRaw = !connected || !frame ? 'no_signal' : frame.status;
  void statusRaw;
  const belowConfidence = !!frame && frame.confidence < (useSettingsStore.getState().pi?.detection.min_confidence ?? 85) / 100;
  const effective = status === 'no_signal' || belowConfidence ? 'no_signal' : status;

  const colors = {
    in_tune: { arc: '#4ade80', label: 'Accordé', pill: 'bg-green-500/90' },
    flat: { arc: '#fb923c', label: 'Trop grave', pill: 'bg-orange-500/90' },
    sharp: { arc: '#fb923c', label: 'Trop aigu', pill: 'bg-orange-500/90' },
    no_signal: { arc: 'transparent', label: 'Pas de signal', pill: 'bg-gray-500/60' },
  } as const;
  const c = colors[effective];
  const severe = effective !== 'no_signal' && effective !== 'in_tune' && Math.abs(frame?.delta_cents ?? 0) > 20;
  const labelColor = effective === 'in_tune' ? 'text-green-400' : effective === 'no_signal' ? 'text-gray-400' : severe ? 'text-red-400' : 'text-orange-400';

  const cents = connected && frame ? frame.delta_cents : 0;
  const angle = Math.max(-SWEEP, Math.min(SWEEP, (cents / MAX_CENTS) * SWEEP));
  const overflow = Math.abs(cents) > MAX_CENTS;

  const track = arcPath(100, 100, 78, -SWEEP, SWEEP);
  const arcStart = 0;
  const arcEnd = angle;
  const arc = angle !== 0 ? arcPath(100, 100, 78, arcStart, arcEnd) : '';

  const startPress = () => {
    pressTimer && clearTimeout(pressTimer);
    setPressTimer(setTimeout(() => setUnit((u) => (u === 'hz' ? 'ct' : 'hz')), 600));
  };
  const endPress = () => { pressTimer && clearTimeout(pressTimer); };

  const bigValue = !connected || !frame ? '—' : (unit === 'hz' ? formatLocal(frame.delta_hz, 2) : formatSignedMono(cents, 1));

  return (
    <div className={cn('glass-card p-6', className)}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold tracking-tight">Indicateur d'accordage</h3>
        <span className={cn('inline-block w-3 h-3 rounded-full', c.pill)} aria-label={c.label} />
      </div>
      <div className="flex justify-between text-[11px] text-gray-400 px-2">
        <span>Grave</span>
        <span>Aiguë</span>
      </div>

      <div
        className="relative mx-auto mt-1 select-none"
        style={{ maxWidth: 260, opacity: connected ? 1 : 0.4 }}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onMouseDown={startPress}
        onMouseUp={endPress}
      >
        <svg viewBox="0 0 200 200" className="w-full h-auto">
          {/* graduations */}
          {Array.from({ length: 20 }, (_, i) => {
            const a = -SWEEP + (i * (2 * SWEEP)) / 19;
            const long = i % 2 === 0;
            const p1 = polar(100, 100, long ? 64 : 68, a);
            const p2 = polar(100, 100, 72, a);
            return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="rgba(255,255,255,.25)" strokeWidth={long ? 1.4 : 0.8} />;
          })}
          <path d={track} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={14} strokeLinecap="round" />
          {/* repère 0 */}
          <circle cx={100} cy={100 + 0} r={2.5} fill="rgba(255,255,255,.7)" />
          <text x={100} y={22} textAnchor="middle" fontSize={11} fill="rgba(255,255,255,.7)">0</text>
          <text x={30} y={172} fontSize={10} fill="rgba(255,255,255,.45)">−25 ct</text>
          <text x={170} y={172} fontSize={10} fill="rgba(255,255,255,.45)" textAnchor="end">+25 ct</text>
          {/* arc */}
          {arc && (
            <path
              d={arc}
              fill="none"
              stroke={c.arc}
              strokeWidth={14}
              strokeLinecap="round"
              style={{ filter: `drop-shadow(0 0 6px ${c.arc})`, opacity: connected ? 1 : 0.4 }}
              className={overflow ? 'animate-pulse' : ''}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-4xl font-light tabular-nums tracking-tight">
            {bigValue}
          </span>
          <span className="text-sm text-gray-400">{unit === 'hz' ? 'Hz' : 'ct'}</span>
        </div>
      </div>

      <div className="mt-3 text-center">
        <span className="font-mono text-3xl font-bold tabular-nums">
          {!connected || !frame ? '—' : formatSignedMono(cents, 1)}
        </span>
        <span className="ml-1 text-sm text-gray-400">ct</span>
        <p className={cn('text-sm font-medium mt-1', labelColor)}>{c.label}</p>
      </div>
    </div>
  );
}
