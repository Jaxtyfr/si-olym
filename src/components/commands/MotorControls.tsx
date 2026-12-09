import * as React from 'react';
import { CircleStop } from 'lucide-react';
import { useMotorStore } from '@/stores/motorStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useConnectionStore } from '@/stores/connectionStore';
import { piService } from '@/lib/piService';
import { formatMono } from '@/lib/format';
import { cn } from '@/lib/utils';

const DIR_LABEL = { cw: 'Horaire', ccw: 'Anti-horaire', stopped: 'Arrêté' } as const;

export function MotorControls({ className }: { className?: string }) {
  const motor = useMotorStore((s) => s.state);
  const session = useSessionStore((s) => s.session);
  const connected = useConnectionStore((s) => s.status === 'connected');
  const [manualUI, setManualUI] = React.useState(false);

  const locked = session?.state === 'running';
  const simulated = motor?.simulated ?? false;
  const manualOn = motor?.manual_enabled ?? manualUI;
  const jogAllowed = manualOn && !locked && connected && !simulated;

  const setManual = async (v: boolean) => {
    setManualUI(v);
    await piService.send('motor.manual', { enabled: v });
  };

  // Appui maintenu : jog à l'appui, stop au relâchement.
  const startJog = (direction: 'cw' | 'ccw') => {
    if (!jogAllowed) return;
    piService.send('motor.jog', { direction });
  };
  const stopJog = () => {
    if (!manualOn) return;
    piService.send('motor.jog', { direction: 'stop' });
  };

  const btnClass = (active: boolean) =>
    cn(
      'h-16 w-full rounded-2xl flex items-center justify-center gap-2 font-medium transition-all select-none touch-none',
      !active && 'opacity-35 pointer-events-none',
      'bg-white/5 border border-white/10',
    );

  return (
    <div className={cn('rounded-3xl bg-white/5 border border-white/10 p-4', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Mode manuel</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-white/10 text-xs">{DIR_LABEL[motor?.direction ?? 'stopped']}</span>
          <button
            role="switch"
            aria-checked={manualOn}
            disabled={locked}
            onClick={() => setManual(!manualOn)}
            className={cn('relative w-14 h-8 rounded-full transition-colors', manualOn ? 'bg-green-500' : 'bg-gray-700', locked && 'opacity-50')}
          >
            <span className={cn('absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform', manualOn && 'translate-x-6')} />
          </button>
        </div>
      </div>

      {locked && (
        <p className="text-xs text-orange-300 mb-3">Arrêtez la session pour piloter le moteur.</p>
      )}
      {simulated && (
        <div className="rounded-2xl bg-orange-500/10 border border-orange-500/30 px-4 py-3 mb-4">
          <p className="text-xs text-orange-300">Mode démonstration : moteur simulé, rotation désactivée.</p>
        </div>
      )}

      <div className="space-y-3">
        <button
          className={btnClass(jogAllowed)}
          disabled={!jogAllowed}
          onPointerDown={() => startJog('ccw')}
          onPointerUp={stopJog}
          onPointerLeave={stopJog}
        >
          ← Anti-horaire
        </button>
        <button
          className="h-16 w-full rounded-2xl flex items-center justify-center gap-2 font-medium bg-red-900/50 text-red-200 border border-red-500/40"
          onClick={stopJog}
        >
          <CircleStop className="h-5 w-5" /> Arrêt
        </button>
        <button
          className={btnClass(jogAllowed)}
          disabled={!jogAllowed}
          onPointerDown={() => startJog('cw')}
          onPointerUp={stopJog}
          onPointerLeave={stopJog}
        >
          Horaire →
        </button>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
          <span className="text-sm text-gray-400">Position</span>
          <span className="font-mono text-sm">{formatMono(motor?.position_steps ?? 0, 0)} pas</span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5">
          <span className="text-sm text-gray-400">Direction</span>
          <span className="text-sm">{DIR_LABEL[motor?.direction ?? 'stopped']}</span>
        </div>
      </div>
    </div>
  );
}
