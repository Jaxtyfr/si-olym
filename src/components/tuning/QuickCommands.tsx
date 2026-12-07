import * as React from 'react';
import { Play, Pause, Square, CirclePlay, SkipForward, Mic } from 'lucide-react';
import { useSessionStore } from '@/stores/sessionStore';
import { usePianosStore } from '@/stores/pianosStore';
import { useTuningStore } from '@/stores/tuningStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { piService } from '@/lib/piService';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Activation selon la machine à états de session (section 6.1).
function availability(state: string | undefined) {
  const s = state ?? 'idle';
  return {
    start: (s === 'idle' || s === 'ready') && s !== 'running',
    pause: s === 'running',
    stop: s === 'running' || s === 'paused',
    resume: s === 'paused',
    next: s === 'running' || s === 'paused',
  };
}

export function QuickCommands({ className }: { className?: string }) {
  const session = useSessionStore((s) => s.session);
  const pianos = usePianosStore();
  const frame = useTuningStore((s) => s.frame);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const { toast } = useToast();
  const [pending, setPending] = React.useState<string | null>(null);

  const selected = pianos.pianos.find((p) => p.id === pianos.selectedId) ?? null;
  const avail = availability(session?.state);
  const state = session?.state ?? 'idle';

  const run = async (action: string, cmd: string, confirm?: () => boolean) => {
    if (confirm && !confirm()) return;
    setPending(action);
    const ok = await piService.send(cmd);
    setPending(null);
    if (!ok) toast({ title: 'Commande refusée', description: 'Le Raspberry Pi n\u2019a pas confirmé (ack).', variant: 'destructive' });
  };

  const stopConfirmed = () => window.confirm('Arrêter l\u2019accordage ?\n\nLa progression est conservée.');

  const btn = (active: boolean, primary: boolean, destructive = false) =>
    cn(
      'h-16 w-full rounded-2xl flex items-center justify-center gap-2 font-medium transition-all',
      !active && 'opacity-35 pointer-events-none',
      pending && 'animate-pulse',
      destructive
        ? 'bg-red-900/50 text-red-200 border border-red-500/40 hover:bg-red-900/70'
        : primary
          ? 'bg-[#f2f2f0] text-black hover:bg-white'
          : 'bg-white/5 border border-white/10 hover:bg-white/10',
    );

  return (
    <div className={cn('glass-card p-6', className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-tight">Commandes rapides</h3>
        <span className="text-[11px] text-gray-400">{selected?.name ?? 'Aucun piano'}</span>
      </div>
      <div className="space-y-3">
        <Button className={btn(avail.start && connected, state === 'idle' || state === 'ready')} disabled={!avail.start || !connected} onClick={() => run('start', 'session.start')}>
          {pending === 'start' ? '…' : <><Play className="h-5 w-5" /> Démarrer</>}
        </Button>
        <Button className={btn(avail.pause && connected, state === 'running')} disabled={!avail.pause || !connected} onClick={() => run('pause', 'session.pause')}>
          {pending === 'pause' ? '…' : <><Pause className="h-5 w-5" /> Pause</>}
        </Button>
        <Button className={btn(avail.stop && connected, false, true)} disabled={!avail.stop || !connected} onClick={() => run('stop', 'session.stop', stopConfirmed)}>
          {pending === 'stop' ? '…' : <><Square className="h-5 w-5" /> Arrêter</>}
        </Button>
        <Button className={btn(avail.resume && connected, state === 'paused')} disabled={!avail.resume || !connected} onClick={() => run('resume', 'session.resume')}>
          {pending === 'resume' ? '…' : <><CirclePlay className="h-5 w-5" /> Reprendre</>}
        </Button>
        <Button className={btn(avail.next && connected, false)} disabled={!avail.next || !connected} onClick={() => run('next', 'session.next')}>
          {pending === 'next' ? '…' : <><SkipForward className="h-5 w-5" /> Suivant</>}
        </Button>
      </div>
      <div className="mt-5 flex justify-center">
        <div className="relative w-12 h-12">
          <svg viewBox="0 0 48 48" className="w-full h-full -rotate-90">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="3" />
            <circle
              cx="24" cy="24" r="20" fill="none"
              stroke={frame && frame.input_level > 0.95 ? '#ef4444' : 'rgba(255,255,255,.8)'}
              strokeWidth="3" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 20}
              strokeDashoffset={2 * Math.PI * 20 * (1 - (frame?.input_level ?? 0))}
              className="transition-all duration-150"
            />
          </svg>
          <Mic className="absolute inset-0 m-auto h-5 w-5 text-gray-300" />
        </div>
      </div>
      {!pianos.appliedTuning && state === 'idle' && (
        <p className="text-xs text-orange-300/90 text-center mt-3">
          Appliquez d'abord un accordage dans l'onglet Commandes.
        </p>
      )}
    </div>
  );
}
