import * as React from 'react';
import { ChevronUp, ChevronDown, X } from 'lucide-react';
import { useSessionStore } from '@/stores/sessionStore';
import { usePianosStore } from '@/stores/pianosStore';
import { piService } from '@/lib/piService';
import { allNotes, noteToFrench, noteFromFrench } from '@/lib/format';
import { cn } from '@/lib/utils';

const NOTES = allNotes();

// Échange Première/Dernière quand on change le sens (section 6.5 W11-12).
function swap(a: string, b: string): [string, string] { return [b, a]; }

export function SessionConfig({ className }: { className?: string }) {
  const plan = useSessionStore((s) => s.plan);
  const session = useSessionStore((s) => s.session);
  const pianos = usePianosStore();
  const locked = session?.state === 'running';
  const [first, setFirst] = React.useState('A4');
  const [last, setLast] = React.useState('C7');
  const [scope, setScope] = React.useState<'full' | 'partial'>('full');
  const [direction, setDirection] = React.useState<'low_to_high' | 'high_to_low'>('low_to_high');
  const [stretch, setStretch] = React.useState(true);
  const [inharmonic, setInharmonic] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [picker, setPicker] = React.useState<'first' | 'last' | null>(null);
  const debounce = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedPiano = pianos.pianos.find((p) => p.id === pianos.selectedId) ?? null;
  const rangeNotes = React.useMemo(() => {
    const i1 = NOTES.indexOf(first);
    const i2 = NOTES.indexOf(last);
    const [lo, hi] = i1 <= i2 ? [i1, i2] : [i2, i1];
    return NOTES.slice(lo, hi + 1);
  }, [first, last]);

  // Envoi session.configure (debounce 300 ms)
  const push = React.useCallback((cfg: { first: string; last: string; scope: 'full' | 'partial'; direction: string; stretch: boolean; inharmonic: boolean; selected: string[] }) => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      piService.configureSession({
        first_note: noteToFrench(cfg.first),
        last_note: noteToFrench(cfg.last),
        scope: cfg.scope,
        selected_notes: cfg.scope === 'partial' ? cfg.selected : undefined,
        direction: cfg.direction as 'low_to_high' | 'high_to_low',
        stretch_correction: cfg.stretch,
        inharmonic_correction: cfg.inharmonic,
      });
    }, 300);
  }, []);

  const updateFirst = (n: string) => { setFirst(n); push({ first: n, last, scope, direction, stretch, inharmonic, selected: [...selected] }); };
  const updateLast = (n: string) => { setLast(n); push({ first, last: n, scope, direction, stretch, inharmonic, selected: [...selected] }); };
  const updateScope = (s: 'full' | 'partial') => {
    setScope(s);
    if (s === 'partial') setSelected(new Set(rangeNotes));
    push({ first, last, scope: s, direction, stretch, inharmonic, selected: s === 'partial' ? [...rangeNotes] : [] });
  };
  const updateDirection = (d: 'low_to_high' | 'high_to_low') => {
    setDirection(d);
    const [f, l] = swap(first, last);
    setFirst(f); setLast(l);
    push({ first: f, last: l, scope, direction: d, stretch, inharmonic, selected: [...selected] });
  };
  const toggleStretch = (v: boolean) => { setStretch(v); push({ first, last, scope, direction, stretch: v, inharmonic, selected: [...selected] }); };
  const toggleInharmonic = (v: boolean) => { setInharmonic(v); push({ first, last, scope, direction, stretch, inharmonic: v, selected: [...selected] }); };

  const toggleNote = (n: string) => {
    const next = new Set(selected);
    if (next.has(n)) next.delete(n); else next.add(n);
    setSelected(next);
    push({ first, last, scope, direction, stretch, inharmonic, selected: [...next] });
  };

  const stringCount = plan?.total_strings ?? 0;
  const noteCount = scope === 'partial' ? selected.size : rangeNotes.length;

  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
      <h3 className="text-sm font-semibold mb-4">Configuration de session</h3>

      <button
        className="w-full flex items-center justify-between rounded-full bg-black/40 border border-white/15 px-4 h-12 mb-3 disabled:opacity-50"
        onClick={() => !locked && setPicker('first')}
        disabled={locked}
      >
        <span className="text-sm text-gray-400">Première note</span>
        <span className="font-medium">{noteToFrench(first)}</span>
      </button>
      <button
        className="w-full flex items-center justify-between rounded-full bg-black/40 border border-white/15 px-4 h-12 mb-4 disabled:opacity-50"
        onClick={() => !locked && setPicker('last')}
        disabled={locked}
      >
        <span className="text-sm text-gray-400">Dernière note</span>
        <span className="font-medium">{noteToFrench(last)}</span>
      </button>

      <p className="text-sm text-gray-400 mb-2">Portée</p>
      <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-white/5 border border-white/10 mb-4">
        {(['full', 'partial'] as const).map((s) => (
          <button
            key={s}
            disabled={locked}
            className={cn('h-10 rounded-xl text-sm', scope === s ? 'bg-white/15 font-medium' : 'text-gray-400')}
            onClick={() => updateScope(s)}
          >
            {s === 'full' ? 'Complet' : 'Partiel'}
          </button>
        ))}
      </div>

      {scope === 'partial' && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-1.5 mb-2">
            <button className="px-3 py-1 rounded-full bg-white/10 text-xs" onClick={() => setSelected(new Set(rangeNotes))}>Tout</button>
            <button className="px-3 py-1 rounded-full bg-white/10 text-xs" onClick={() => setSelected(new Set())}>Aucune</button>
            <button className="px-3 py-1 rounded-full bg-white/10 text-xs" onClick={() => {
              const todo = new Set(rangeNotes.filter((n) => (selectedPiano?.notes_state ?? {})[n] !== 'tuned'));
              setSelected(todo);
            }}>Non accordées</button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {rangeNotes.map((n) => (
              <button
                key={n}
                onClick={() => toggleNote(n)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs border',
                  selected.has(n) ? 'bg-white/20 border-white/40' : 'bg-white/5 border-white/10 text-gray-400',
                )}
              >
                {noteToFrench(n)}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-sm text-gray-400 mb-2">Sens d'accordage</p>
      <div className="rounded-2xl bg-white/5 border border-white/10 p-1 mb-4">
        <button
          disabled={locked}
          className={cn('w-full h-10 rounded-xl text-sm', direction === 'low_to_high' ? 'bg-white/15 font-medium' : 'text-gray-400')}
          onClick={() => updateDirection('low_to_high')}
        >
          Grave → Aiguë
        </button>
        <button
          disabled={locked}
          className={cn('w-full h-10 rounded-xl text-sm', direction === 'high_to_low' ? 'bg-white/15 font-medium' : 'text-gray-400')}
          onClick={() => updateDirection('high_to_low')}
        >
          Aiguë → Grave
        </button>
      </div>

      <p className="text-sm text-gray-400 mb-2">Corrections</p>
      <div className="flex items-center justify-between py-2.5">
        <div>
          <p className="text-sm">Correction d'étalement</p>
          <p className="text-[11px] text-gray-400">Compense l'inharmonicité</p>
        </div>
        <button
          role="switch"
          aria-checked={stretch}
          disabled={locked}
          onClick={() => toggleStretch(!stretch)}
          className={cn('relative w-14 h-8 rounded-full transition-colors', stretch ? 'bg-green-500' : 'bg-gray-700')}
        >
          <span className={cn('absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform', stretch && 'translate-x-6')} />
        </button>
      </div>
      <div className="flex items-center justify-between py-2.5">
        <div>
          <p className="text-sm">Correction inharmonique</p>
          <p className="text-[11px] text-gray-400">Ajuste les partiels supérieurs</p>
        </div>
        <button
          role="switch"
          aria-checked={inharmonic}
          disabled={locked}
          onClick={() => toggleInharmonic(!inharmonic)}
          className={cn('relative w-14 h-8 rounded-full transition-colors', inharmonic ? 'bg-green-500' : 'bg-gray-700')}
        >
          <span className={cn('absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform', inharmonic && 'translate-x-6')} />
        </button>
      </div>

      <p className="text-[11px] text-gray-400 mt-3">
        {noteCount} notes • {stringCount} cordes{plan?.estimated_minutes ? ' • ~' + plan.estimated_minutes + ' min' : ''}
      </p>

      {picker && (
        <div className="fixed inset-0 z-50 flex items-end" onClick={() => setPicker(null)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative w-full rounded-t-[28px] bg-[#121318] border-t border-white/15 p-5 max-h-[70dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold">{picker === 'first' ? 'Première note' : 'Dernière note'}</p>
              <button onClick={() => setPicker(null)} aria-label="Fermer"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-4 gap-2 pb-6">
              {NOTES.map((n) => (
                <button
                  key={n}
                  className={cn(
                    'h-11 rounded-xl border text-sm',
                    (picker === 'first' ? first : last) === n ? 'bg-white/20 border-white/40' : 'bg-white/5 border-white/10',
                  )}
                  onClick={() => {
                    if (picker === 'first') updateFirst(n); else updateLast(n);
                    setPicker(null);
                  }}
                >
                  {noteToFrench(n)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
