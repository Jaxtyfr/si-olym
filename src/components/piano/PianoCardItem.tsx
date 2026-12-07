import * as React from 'react';
import { Piano as PianoIcon, Pencil, MoreHorizontal, Check } from 'lucide-react';
import type { Piano } from '@/lib/types';
import { piService } from '@/lib/piService';
import { usePianosStore } from '@/stores/pianosStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const TYPE_LABEL = { queue: 'Queue', droit: 'Droit' } as const;
const STATUS_LABEL = {
  ready: 'Prêt pour accordage', in_progress: 'Accordage en cours',
  partial: 'Partiel', unavailable: 'Indisponible',
} as const;

export function PianoCardItem({ piano, onEdit }: { piano: Piano; onEdit: (p: Piano) => void }) {
  const { selectedId } = usePianosStore();
  const session = useSessionStore((s) => s.session);
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const isSelected = selectedId === piano.id;
  const locked = session?.state === 'running' || session?.state === 'paused';
  const progress = piano.total_strings > 0 ? Math.round((piano.tuned_strings / piano.total_strings) * 100) : 0;

  const handleSelect = async () => {
    if (locked && !isSelected) {
      toast({ title: 'Piano verrouillé', description: 'Impossible de changer de piano pendant un accordage en cours.', variant: 'destructive' });
      return;
    }
    await piService.applyPianoSelection(isSelected ? null : piano);
    toast({ title: isSelected ? 'Piano désélectionné' : 'Piano sélectionné' });
  };

  return (
    <div
      className={cn(
        'rounded-3xl bg-white/5 border p-4 transition-all',
        isSelected ? 'border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.08)]' : 'border-white/10',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
          <PianoIcon className="h-5 w-5 text-gray-300" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{piano.name}</p>
          <p className="text-sm text-gray-400 truncate">{piano.brand} • {piano.model}</p>
        </div>
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/10"
            aria-label="Menu"
          >
            <MoreHorizontal className="h-5 w-5 text-gray-300" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-10 z-20 w-48 rounded-2xl bg-[#15161a] border border-white/15 shadow-xl overflow-hidden">
              {['Modifier', 'Dupliquer', 'Réinitialiser la progression', 'Supprimer'].map((a) => (
                <button
                  key={a}
                  className={cn('w-full px-4 py-3 text-left text-sm hover:bg-white/5', a === 'Supprimer' && 'text-red-300')}
                  onClick={async () => {
                    setMenuOpen(false);
                    if (a === 'Modifier') onEdit(piano);
                    else if (a === 'Dupliquer') {
                      await piService.send('piano.create', { ...piano, id: undefined, name: piano.name + ' (copie)' });
                    } else if (a === 'Réinitialiser la progression') {
                      await piService.send('piano.update', { id: piano.id, changes: { tuned_strings: 0, notes_state: {} } });
                    } else if (window.confirm('Supprimer ce piano ? Cette action est définitive.')) {
                      await piService.send('piano.delete', { id: piano.id });
                    }
                  }}
                >
                  {a}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-gray-400">Type</span>
        <span className="px-3 py-1 rounded-full bg-white/10 text-xs">{TYPE_LABEL[piano.type]}</span>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm text-gray-400">Dernier accordage</span>
        <span className="text-sm">{piano.last_tuning_date ?? '—'}</span>
      </div>

      {(piano.status === 'in_progress' || piano.status === 'partial') && (
        <div className="mt-3">
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-white/80 rounded-full" style={{ width: progress + '%' }} />
          </div>
          <p className="text-[11px] text-gray-400 mt-1">{progress} % — {piano.tuned_strings}/{piano.total_strings} cordes</p>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button
          onClick={handleSelect}
          className={cn(
            'flex-1 h-12 rounded-full font-medium',
            isSelected ? 'bg-white/10 border border-white/30 text-white' : 'bg-[#f2f2f0] text-black hover:bg-white',
          )}
        >
          {isSelected ? <><Check className="h-4 w-4" /> Sélectionné</> : '✓ Sélectionner'}
        </Button>
        <Button
          variant="outline"
          className="w-12 h-12 rounded-2xl p-0 border-white/15"
          onClick={() => onEdit(piano)}
          aria-label="Modifier"
        >
          <Pencil className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
