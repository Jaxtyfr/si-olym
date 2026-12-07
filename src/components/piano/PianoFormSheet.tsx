import * as React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { piService } from '@/lib/piService';
import { usePianosStore } from '@/stores/pianosStore';
import { useToast } from '@/hooks/use-toast';
import type { CatalogEntry, Piano } from '@/lib/types';
import { cn } from '@/lib/utils';

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  piano?: Piano | null;
}

export function PianoFormSheet({ open, onOpenChange, piano }: Props) {
  const results = usePianosStore((s) => s.catalogResults);
  const { toast } = useToast();
  const [name, setName] = React.useState('');
  const [brand, setBrand] = React.useState('');
  const [model, setModel] = React.useState('');
  const [type, setType] = React.useState<'queue' | 'droit'>('queue');
  const [lastDate, setLastDate] = React.useState('');
  const [notes, setNotes] = React.useState('');
  const [catalogId, setCatalogId] = React.useState<string | undefined>(undefined);
  const [catalogInfo, setCatalogInfo] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setName(piano?.name ?? '');
      setBrand(piano?.brand ?? '');
      setModel(piano?.model ?? '');
      setType(piano?.type ?? 'queue');
      setLastDate(piano?.last_tuning_date ?? '');
      setCatalogId(piano?.catalog_id);
      setCatalogInfo(piano?.catalog_id ? piano.total_strings + ' cordes' : null);
      setQuery('');
    }
  }, [open, piano]);

  // Recherche catalogue debounce 250 ms
  React.useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      if (query.trim().length >= 2) piService.send('catalog.search', { query });
    }, 250);
    return () => clearTimeout(t);
  }, [query, open]);

  const valid = name.trim() && brand.trim() && model.trim();

  const handleSave = async () => {
    if (!valid) return;
    setSaving(true);
    const payload = {
      name: name.trim(), brand: brand.trim(), model: model.trim(), type,
      catalog_id: catalogId,
      last_tuning_date: lastDate || undefined,
    };
    const ok = piano
      ? await piService.send('piano.update', { id: piano.id, changes: payload })
      : await piService.send('piano.create', payload);
    setSaving(false);
    if (ok) {
      toast({ title: piano ? 'Piano modifié' : 'Piano ajouté', description: 'Enregistré sur le Raspberry Pi.' });
      onOpenChange(false);
    } else {
      toast({ title: 'Échec', description: 'Le Raspberry Pi n\u2019a pas répondu.', variant: 'destructive' });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-[28px] bg-[#121318] border-white/15 max-h-[90dvh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-white">{piano ? 'Modifier le piano' : 'Nouveau piano'}</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 pb-8">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Recherche catalogue</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Marque ou modèle…"
                className="pl-9 rounded-full bg-white/5 border-white/15 text-white"
              />
            </div>
            {query.trim().length >= 2 && results.length > 0 && (
              <div className="mt-2 rounded-2xl border border-white/10 divide-y divide-white/5 overflow-hidden">
                {results.slice(0, 5).map((c: CatalogEntry) => (
                  <button
                    key={c.catalog_id}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-white/5"
                    onClick={() => {
                      setBrand(c.brand); setModel(c.model); setType(c.type);
                      setCatalogId(c.catalog_id); setCatalogInfo('230 cordes • acier / cuivre');
                      setQuery('');
                    }}
                  >
                    <span className="font-medium">{c.brand}</span> <span className="text-gray-400">• {c.model}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {catalogInfo && (
            <p className="text-[11px] text-gray-400 px-1">Catalogue : {catalogInfo}</p>
          )}

          <div>
            <label className="text-xs text-gray-400 mb-1 block">Nom *</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Salon de concert" className="rounded-full bg-white/5 border-white/15 text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Marque *</label>
              <Input value={brand} onChange={(e) => { setBrand(e.target.value); setCatalogId(undefined); }} className="rounded-full bg-white/5 border-white/15 text-white" />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Modèle *</label>
              <Input value={model} onChange={(e) => { setModel(e.target.value); setCatalogId(undefined); }} className="rounded-full bg-white/5 border-white/15 text-white" />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Type *</label>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white/5 border border-white/10">
              {(['queue', 'droit'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={cn('h-10 rounded-full text-sm', type === t ? 'bg-white/15 font-medium' : 'text-gray-400')}
                >
                  {t === 'queue' ? 'Queue' : 'Droit'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Dernier accordage (facultatif)</label>
            <Input type="date" value={lastDate} onChange={(e) => setLastDate(e.target.value)} className="rounded-full bg-white/5 border-white/15 text-white" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1 h-12 rounded-full border-white/15" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button
              className="flex-1 h-12 rounded-full bg-[#f2f2f0] text-black hover:bg-white"
              disabled={!valid || saving}
              onClick={handleSave}
            >
              {saving ? '…' : 'Enregistrer'}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
