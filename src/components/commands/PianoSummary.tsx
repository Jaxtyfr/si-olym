import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePianosStore } from '@/stores/pianosStore';
import { Button } from '@/components/ui/button';

const STATUS = {
  ready: { label: 'Prêt pour accordage', cls: 'bg-green-500/20 text-green-300' },
  in_progress: { label: 'Accordage en cours', cls: 'bg-orange-500/20 text-orange-300' },
  partial: { label: 'Partiel', cls: 'bg-orange-500/20 text-orange-300' },
  unavailable: { label: 'Indisponible', cls: 'bg-white/10 text-gray-300' },
} as const;

export function PianoSummary() {
  const pianos = usePianosStore((s) => s.pianos);
  const selectedId = usePianosStore((s) => s.selectedId);
  const navigate = useNavigate();
  const piano = pianos.find((p) => p.id === selectedId) ?? null;

  if (!piano) {
    return (
      <div className="rounded-3xl bg-white/5 border border-white/10 p-6 text-center">
        <p className="text-sm font-medium mb-3">Aucun piano sélectionné</p>
        <Button className="rounded-full bg-[#f2f2f0] text-black" onClick={() => navigate('/piano')}>
          Choisir un piano
        </Button>
      </div>
    );
  }

  const st = STATUS[piano.status];
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4" onClick={() => navigate('/piano')}>
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <p className="font-semibold">Piano sélectionné</p>
          <p className="text-sm text-gray-400 truncate">{piano.brand} • {piano.model}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/10 text-xs flex-shrink-0">
          {piano.type === 'queue' ? 'Queue' : 'Droit'}
        </span>
      </div>
      <div className="mt-3 space-y-2">
        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
          <span className="text-sm text-gray-400">Nom</span>
          <span className="text-sm truncate ml-3">{piano.name}</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
          <span className="text-sm text-gray-400 flex-shrink-0">Dernier accordage</span>
          <span className="text-sm ml-3 whitespace-nowrap">{piano.last_tuning_date ?? '—'}</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
          <span className="text-sm text-gray-400">Statut</span>
          <span className={'px-3 py-1 rounded-full text-xs ' + st.cls}>{st.label}</span>
        </div>
      </div>
    </div>
  );
}
