import * as React from 'react';
import { useTuningStore } from '@/stores/tuningStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { formatMono } from '@/lib/format';

// Rafraîchit visuellement à 5 Hz max pour éviter le scintillement.
function useThrottled<T>(value: T, ms = 200): T {
  const [snap, setSnap] = React.useState(value);
  const last = React.useRef(0);
  React.useEffect(() => {
    const now = Date.now();
    if (now - last.current >= ms) {
      last.current = now;
      setSnap(value);
    } else {
      const t = setTimeout(() => {
        last.current = Date.now();
        setSnap(value);
      }, ms - (now - last.current));
      return () => clearTimeout(t);
    }
  }, [value, ms]);
  return snap;
}

export function HarmonicAnalysis({ className }: { className?: string }) {
  const frame = useTuningStore((s) => s.frame);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const throttled = useThrottled(connected ? frame : null);
  const harmonics = React.useMemo(() => {
    const hs = throttled?.harmonics ?? [];
    return Array.from({ length: 6 }, (_, i) => hs.find((h) => h.n === i + 1) ?? { n: i + 1, freq_hz: null, amp: 0 });
  }, [throttled]);
  const hasShare = harmonics.some((h) => (h as { share_pct?: number }).share_pct !== undefined);

  return (
    <div className={'glass-card p-6 ' + (className ?? '')} style={{ opacity: connected ? 1 : 0.4 }}>
      <h3 className="text-sm font-semibold tracking-tight">Analyse harmonique</h3>
      <p className="text-[11px] text-gray-400 mt-1">Partiels détectés dans le spectre</p>
      <div className="border-t border-white/10 mt-3 pt-4">
        <div className="flex items-end justify-between h-[160px] gap-2">
          {harmonics.map((h) => (
            <div key={h.n} className="flex-1 flex flex-col items-center justify-end h-full">
              <div
                className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-white/70 to-white/25 transition-all duration-200"
                style={{ height: Math.max(2, h.amp * 100) + '%' }}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-1">
          {harmonics.map((h) => (
            <span key={h.n} className="flex-1 text-center font-mono text-[11px] text-gray-400">H{h.n}</span>
          ))}
        </div>

        <div className="mt-5 space-y-1">
          {harmonics.map((h) => {
            const missing = h.freq_hz === null;
            return (
              <div key={h.n} className="flex items-center gap-3 py-2" style={{ opacity: missing ? 0.4 : 1 }}>
                <span className="w-8 font-mono text-xs text-gray-400">H{h.n}</span>
                <span className="w-20 text-sm">{missing ? '—' : formatMono(h.freq_hz!, 1) + ' Hz'}</span>
                <span className="w-10 font-mono text-xs text-gray-400">{missing ? '—' : formatMono(h.amp, 2)}</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-white/90 to-white/50" style={{ width: h.amp * 100 + '%' }} />
                </div>
                {hasShare && (
                  <span className="w-10 text-right font-mono text-xs text-gray-400">
                    {h.share_pct !== undefined ? h.share_pct + '%' : '—'}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
