import * as React from 'react';
import { Clock, Check, AlertCircle, X } from 'lucide-react';
import { useSessionStore } from '@/stores/sessionStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { relativeAge } from '@/lib/format';
import { cn } from '@/lib/utils';

const RESULT_ICON = { ok: Check, warn: AlertCircle, fail: X } as const;
const RESULT_TONE = {
  ok: 'bg-green-500/20 text-green-300',
  warn: 'bg-orange-500/20 text-orange-300',
  fail: 'bg-red-500/20 text-red-300',
} as const;

export function ProgressCard({ className }: { className?: string }) {
  const session = useSessionStore((s) => s.session);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const s = connected ? session : null;
  const done = s?.state === 'done';
  const paused = s?.state === 'paused';
  const percent = s?.percent ?? 0;

  return (
    <div className={'glass-card p-6 ' + (className ?? '')} style={{ opacity: connected ? 1 : 0.4 }}>
      <h3 className="text-sm font-semibold tracking-tight">Progression de l'accordage</h3>
      <div className="border-t border-white/10 mt-3 pt-4">
        <p className="text-[11px] uppercase tracking-widest text-gray-400">Note actuelle</p>
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold">{done ? 'Terminé' : (s?.current_note ?? '—')}</span>
            {paused && <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[11px]">En pause</span>}
          </div>
          <button className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center" aria-label="Historique complet">
            <Clock className="h-4 w-4 text-gray-300" />
          </button>
        </div>
        <div className="flex items-center justify-between mt-4">
          <span className="text-sm text-gray-400">Progression</span>
          <span className="text-sm font-semibold">{percent}%</span>
        </div>
        <div className="mt-1 h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all duration-500', done ? 'bg-green-400' : 'bg-white')}
            style={{ width: percent + '%' }}
          />
        </div>

        <div className="mt-4 space-y-2">
          {[
            { n: s?.tuned_count ?? 0, label: 'Accordées' },
            { n: s?.remaining_count ?? 0, label: 'Restantes' },
            { n: s?.total ?? 0, label: 'Total' },
          ].map((t) => (
            <div key={t.label} className="rounded-2xl bg-white/5 border border-white/10 py-3 text-center">
              <p className="text-2xl font-bold tabular-nums">{t.n}</p>
              <p className="text-[11px] text-gray-400">{t.label}</p>
            </div>
          ))}
        </div>

        <p className="text-[11px] uppercase tracking-widest text-gray-400 mt-5 mb-2">Historique récent</p>
        <div className="space-y-1.5">
          {(s?.history ?? []).slice(0, 5).map((h, i) => {
            const Icon = RESULT_ICON[h.result];
            return (
              <div key={i} className="flex items-center gap-3 py-1.5">
                <span className={cn('w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0', RESULT_TONE[h.result])}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">{h.note}</p>
                  <p className="text-[11px] text-gray-400 font-mono">
                    {h.freq_hz.toFixed(2)} Hz • {(h.final_delta_cents > 0 ? '+' : '') + h.final_delta_cents.toFixed(1)}
                  </p>
                </div>
                <span className="text-[11px] text-gray-400 flex-shrink-0">{relativeAge(h.ts, now)}</span>
              </div>
            );
          })}
          {(!s || s.history.length === 0) && (
            <p className="text-sm text-gray-400 py-3 text-center">Aucun accordage pour l'instant</p>
          )}
        </div>
      </div>
    </div>
  );
}
