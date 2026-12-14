import { create } from 'zustand';

export type ConnStatus = 'connected' | 'connecting' | 'disconnected' | 'error';
export type LinkQuality = 'ok' | 'degraded' | 'down';

interface ConnectionStore {
  status: ConnStatus;
  detail?: string;
  link: LinkQuality;
  latencyMs: number | null;
  lastConnected?: string;
  simulation: boolean;
  set: (p: Partial<ConnectionStore>) => void;
}

export const useConnectionStore = create<ConnectionStore>((set) => ({
  status: 'disconnected',
  link: 'down',
  latencyMs: null,
  simulation: false,
  set: (p) => set(p),
}));
