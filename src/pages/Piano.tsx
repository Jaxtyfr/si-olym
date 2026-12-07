import * as React from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PianoCardItem } from '@/components/piano/PianoCardItem';
import { PianoFormSheet } from '@/components/piano/PianoFormSheet';
import { ConnectionDot } from '@/components/ConnectionDot';
import { usePianosStore } from '@/stores/pianosStore';
import { useSessionStore } from '@/stores/sessionStore';
import type { Piano as PianoRecord } from '@/lib/types';

// Filtre insensible à la casse et aux accents.
function norm(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export default function Piano() {
  const pianos = usePianosStore((s) => s.pianos);
  const session = useSessionStore((s) => s.session);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PianoRecord | null>(null);
  const [query, setQuery] = React.useState('');
  const [debounced, setDebounced] = React.useState('');

  React.useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const filtered = pianos.filter((p) => {
    if (!debounced.trim()) return true;
    const q = norm(debounced);
    return norm(p.name).includes(q) || norm(p.brand).includes(q) || norm(p.model).includes(q);
  });

  return (
    <div className="min-h-dvh bg-background pb-[140px]">
      <div className="w-full px-5 pt-0 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Pianos</h1>
            <p className="text-sm text-gray-400">Gérez vos pianos et sélectionnez celui à accorder</p>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionDot />
            <Button
              onClick={() => { setEditing(null); setModalOpen(true); }}
              className="h-10 rounded-full bg-[#f2f2f0] text-black hover:bg-white"
            >
              <Plus className="h-4 w-4 mr-1" /> Ajouter
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Rechercher un piano</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un piano…"
                className="pl-9 pr-9 rounded-full bg-white/5 border-white/15"
              />
              {query && (
                <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2" aria-label="Effacer">
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              )}
            </div>
            {debounced.trim() && (
              <p className="text-xs text-gray-400 mt-2">
                {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Mes pianos</h3>
            <div className="space-y-3">
              {filtered.map((p) => (
                <PianoCardItem key={p.id} piano={p} onEdit={(piano) => { setEditing(piano); setModalOpen(true); }} />
              ))}
              {pianos.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-gray-400 mb-3">Aucun piano enregistré</p>
                  <Button className="rounded-full bg-[#f2f2f0] text-black" onClick={() => { setEditing(null); setModalOpen(true); }}>
                    Ajouter un piano
                  </Button>
                </div>
              )}
              {pianos.length > 0 && filtered.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-6">Aucun piano trouvé</p>
              )}
            </div>
          </div>
        </div>

        <PianoFormSheet open={modalOpen} onOpenChange={setModalOpen} piano={editing} />
      </div>
    </div>
  );
}
