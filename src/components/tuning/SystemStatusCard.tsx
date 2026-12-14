import * as React from 'react';
import { Wifi, Cpu } from 'lucide-react';
import { useConnectionStore } from '@/stores/connectionStore';
import { cn } from '@/lib/utils';

type PillTone = 'green' | 'orange' | 'gray' | 'red';

const TONE_CLASS: Record<PillTone, string> = {
  green: 'bg-green-500/20 text-green-300 border border-green-500/30',
  orange: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
  gray: 'bg-white/10 text-gray-300 border border-white/15',
  red: 'bg-red-500/20 text-red-300 border border-red-500/30',
};

function Line({ icon: Icon, label, value, sub, tone }: { icon: React.ElementType; label: string; value: string; sub?: string; tone: PillTone }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
        <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] text-gray-300" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">{label}</p>
        {sub && <p className="text-[11px] text-gray-400 truncate">{sub}</p>}
      </div>
      <span className={cn('px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 min-w-[86px] text-center', TONE_CLASS[tone])}>
        {value}
      </span>
    </div>
  );
}

export function SystemStatusCard({ className }: { className?: string }) {
  const { status, link, latencyMs } = useConnectionStore();

  const linkTone: PillTone = status !== 'connected' ? 'gray' : link === 'ok' ? 'green' : link === 'degraded' ? 'orange' : 'red';
  const linkSub = status !== 'connected'
    ? 'Déconnecté'
    : link === 'ok'
      ? 'Connecté' + (latencyMs != null ? ' · ' + latencyMs + ' ms' : '')
      : link === 'degraded' ? 'Instable' : 'Déconnecté';

  return (
    <div className={'glass-card p-6 ' + (className ?? '')}>
      <h3 className="text-sm font-semibold tracking-tight">État du système</h3>
      <div className="border-t border-white/10 mt-3 pt-2 divide-y divide-white/5">
        <Line icon={Wifi} label="Microphone" value={status === 'connected' ? 'Connecté' : '—'} sub={status === 'connected' ? 'Microphone intégré' : undefined} tone={status === 'connected' ? 'green' : 'gray'} />
        <Line icon={Wifi} label="Qualité signal" value={status === 'connected' ? 'Bon' : '—'} sub={status === 'connected' ? 'Bon' : undefined} tone={status === 'connected' ? 'green' : 'gray'} />
        <Line icon={Wifi} label="Communication RPi" value={status !== 'connected' ? 'Déconnecté' : linkSub} sub={linkSub} tone={linkTone} />
        <Line icon={Cpu} label="Moteur" value={status === 'connected' ? 'Simulé' : '—'} sub={status === 'connected' ? 'Simulé' : undefined} tone={status === 'connected' ? 'orange' : 'gray'} />
        <Line icon={Cpu} label="Fréquence" value={status === 'connected' ? 'Actif' : '—'} sub={status === 'connected' ? 'Actif' : undefined} tone={status === 'connected' ? 'green' : 'gray'} />
      </div>
    </div>
  );
}
