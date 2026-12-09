import * as React from 'react';
import { Lock, Minus, Plus } from 'lucide-react';
import { usePianosStore } from '@/stores/pianosStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { piService } from '@/lib/piService';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatLocal } from '@/lib/format';

type Mode = 'standard' | 'custom' | 'history';

export function TuningSelector() {
  const { appliedTuning, history } = usePianosStore();
  const session = useSessionStore((s) => s.session);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const { toast } = useToast();
  const [mode, setMode] = React.useState<Mode>('standard');
  const [a4, setA4] = React.useState(440);
  const [historyId, setHistoryId] = React.useState<string | null>(null);
  const [applied, setApplied] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    piService.send('tuning.history.get');
  }, []);

  const locked = session?.state === 'running';
  const customValid = a4 >= 415 && a4 <= 466;
  const current: string | null =
    mode === 'standard' ? 'standard' : mode === 'custom' ? 'custom:' + a4 : historyId;
  const dirty = applied !== current;
  const canApply = connected && !locked && !pending && (mode !== 'custom' || customValid) && (mode !== 'history' || !!historyId);

  const handleApply = async () => {
    setPending(true);
    const payload = mode === 'standard'
      ? { mode: 'standard' }
      : mode === 'custom'
        ? { mode: 'custom', a4_hz: a4 }
        : { mode: 'history', history_id: historyId };
    const ok = await piService.send('tuning.apply', payload);
    setPending(false);
    if (ok) {
      setApplied(current);
      usePianosStore.getState().set({ appliedTuning: payload });
      toast({ title: 'Accordage appliqué', description: 'La configuration est enregistrée sur le Pi.' });
    } else {
      toast({ title: 'Échec de l\u2019application', variant: 'destructive' });
    }
  };

  const RadioCard = ({ selected, title, sub, onClick, children }: { selected: boolean; title: string; sub: string; onClick: () => void; children?: React.ReactNode }) => (
    <button
      onClick={onClick}
      disabled={locked}
      className={cn(
        'w-full text-left rounded-2xl border p-4 transition-all disabled:opacity-50',
        selected ? 'border-white/50 bg-white/10' : 'border-white/10 bg-white/5',
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn(
          'mt-1 w-4 h-4 rounded-full border flex-shrink-0',
          selected ? 'bg-white border-white ring-2 ring-white/30' : 'border-gray-400',
        )} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-[11px] text-gray-400">{sub}</p>
          {children}
        </div>
      </div>
    </button>
  );

  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4 relative">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Choix d'accordage</h3>
        {locked && <Lock className="h-4 w-4 text-gray-400" />}
      </div>

      <div className="space-y-2">
        <RadioCard selected={mode === 'standard'} title="Standard (440 Hz)" sub="Tempérament égal classique" onClick={() => setMode('standard')} />

        <RadioCard selected={mode === 'custom'} title="Personnalisé" sub="Fréquence de La4 personnalisée" onClick={() => setMode('custom')}>
          {mode === 'custom' && (
            <div className="mt-3 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center rounded-full bg-black/40 border border-white/15 overflow-hidden">
                <button className="w-10 h-10 flex items-center justify-center" onClick={() => setA4((v) => Math.max(415, +(v - 0.1).toFixed(1)))} aria-label="Moins">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-16 text-center font-mono tabular-nums">{formatLocal(a4, 1)}</span>
                <button className="w-10 h-10 flex items-center justify-center" onClick={() => setA4((v) => Math.min(466, +(v + 0.1).toFixed(1)))} aria-label="Plus">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-sm text-gray-400">Hz</span>
              {!customValid && <span className="text-xs text-red-400">415 à 466 Hz</span>}
            </div>
          )}
        </RadioCard>

        <RadioCard selected={mode === 'history'} title="Historique" sub="Derniers accordages utilisés" onClick={() => setMode('history')}>
          {mode === 'history' && (
            <div className="mt-3 space-y-1.5">
              {history.length === 0 && <p className="text-xs text-gray-400">Aucun accordage enregistré</p>}
              {history.map((h) => (
                <button
                  key={h.id}
                  onClick={(e) => { e.stopPropagation(); setHistoryId(h.id); }}
                  className={cn(
                    'w-full rounded-xl border px-3 py-2 text-left text-xs',
                    historyId === h.id ? 'border-white/50 bg-white/10' : 'border-white/10',
                  )}
                >
                  {new Date(h.date).toLocaleDateString('fr-FR')} • {formatLocal(h.a4_hz, 1)} Hz • {h.temperament} • étalement {formatLocal(h.stretch_cents, 1)} ct
                </button>
              ))}
            </div>
          )}
        </RadioCard>
      </div>

      <div className="border-t border-white/10 mt-4 pt-4">
        <Button
          className={cn('w-full h-13 h-12 rounded-2xl font-medium', applied && !dirty ? 'bg-green-600 text-white' : 'bg-[#f2f2f0] text-black hover:bg-white')}
          disabled={!canApply || (!dirty && !!applied)}
          onClick={handleApply}
        >
          {pending ? '…' : applied && !dirty ? 'Appliqué ✓' : 'Appliquer l\u2019accordage'}
        </Button>
      </div>
    </div>
  );
}
