import * as React from 'react';
import { Play, CheckCircle2, Piano as PianoIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePianosStore } from '@/stores/pianosStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { piService } from '@/lib/piService';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

export function LaunchCard({ className }: { className?: string }) {
  const pianos = usePianosStore();
  const session = useSessionStore((s) => s.session);
  const plan = useSessionStore((s) => s.plan);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const { toast } = useToast();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const piano = pianos.pianos.find((p) => p.id === pianos.selectedId) ?? null;
  const applied = pianos.appliedTuning;
  const state = session?.state ?? 'idle';
  const inSession = state === 'running' || state === 'paused';

  let reason: string | null = null;
  if (!connected) reason = 'Raspberry Pi déconnecté';
  else if (!piano) reason = 'Aucun piano sélectionné';
  else if (!applied) reason = 'Appliquez d\u2019abord un accordage';
  else if (state === 'running') reason = null; // bouton devient "Voir la progression"
  else if (state !== 'idle' && state !== 'ready') reason = 'Session déjà en cours';

  const temperamentLabel = applied
    ? applied.mode === 'standard' ? 'Standard (440 Hz)'
      : applied.mode === 'custom' ? 'Personnalisé (' + applied.a4_hz + ' Hz)'
      : 'Historique'
    : '—';

  const handleLaunch = async () => {
    setConfirmOpen(false);
    setPending(true);
    const ok = await piService.send('session.start');
    setPending(false);
    if (ok) {
      toast({ title: 'Accordage lancé' });
      navigate('/accordage');
    } else {
      toast({ title: 'Impossible de démarrer', description: 'Le Raspberry Pi n\u2019a pas confirmé.', variant: 'destructive' });
    }
  };

  return (
    <div className={className ?? ''}>
      <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
            <span className="flex items-center gap-2 text-sm text-gray-400"><PianoIcon className="h-4 w-4" /> Piano cible</span>
            <span className="text-sm truncate ml-3">{piano?.name ?? '—'}</span>
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
            <span className="flex items-center gap-2 text-sm text-gray-400"><CheckCircle2 className="h-4 w-4" /> Tempérament</span>
            <span className="text-sm ml-3">{temperamentLabel}</span>
          </div>
        </div>

        <Button
          className="w-full h-14 rounded-2xl bg-[#f2f2f0] text-black hover:bg-white font-medium"
          disabled={!!reason || pending}
          onClick={() => setConfirmOpen(true)}
        >
          {inSession ? 'Voir la progression' : pending ? '…' : <><Play className="h-5 w-5" /> Lancer l\u2019accordage</>}
        </Button>
        {reason && !inSession && (
          <p className="text-xs text-orange-300 mt-2 text-center">{reason}</p>
        )}
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-end" onClick={() => setConfirmOpen(false)}>
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative w-full rounded-t-[28px] bg-[#121318] border-t border-white/15 p-5" onClick={(e) => e.stopPropagation()}>
            <p className="font-semibold mb-3">Confirmer le lancement</p>
            <div className="space-y-1.5 text-sm mb-4">
              <p className="flex justify-between"><span className="text-gray-400">Piano</span><span>{piano?.name}</span></p>
              <p className="flex justify-between"><span className="text-gray-400">Plage</span><span>{pianos.appliedTuning ? 'Configurée' : '—'}</span></p>
              <p className="flex justify-between"><span className="text-gray-400">Tempérament</span><span>{temperamentLabel}</span></p>
              <p className="flex justify-between"><span className="text-gray-400">Cordes</span><span>{plan?.total_strings ?? '—'}</span></p>
              {plan?.estimated_minutes != null && (
                <p className="flex justify-between"><span className="text-gray-400">Durée estimée</span><span>~{plan.estimated_minutes} min</span></p>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12 rounded-full border-white/15" onClick={() => setConfirmOpen(false)}>Annuler</Button>
              <Button className="flex-1 h-12 rounded-full bg-[#f2f2f0] text-black" onClick={handleLaunch}>Lancer</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
