import { useConnectionStore } from '@/stores/connectionStore';
import { cn } from '@/lib/utils';

// Pastille de connexion persistante dans l'en-tête de chaque page (optimisation 8).
const TONES = {
  connected: 'bg-green-500',
  connecting: 'bg-orange-400 animate-pulse',
  disconnected: 'bg-gray-500',
  error: 'bg-red-500',
} as const;

const LABELS = {
  connected: 'RPi connecté',
  connecting: 'Connexion…',
  disconnected: 'RPi déconnecté',
  error: 'Erreur de connexion',
} as const;

export function ConnectionDot() {
  const status = useConnectionStore((s) => s.status);
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
      <span className={cn('w-2 h-2 rounded-full', TONES[status])} />
      <span className="text-xs font-medium">{LABELS[status]}</span>
    </div>
  );
}
