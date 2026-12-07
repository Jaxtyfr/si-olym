import { create } from 'zustand';
import type { TuningFrame } from '../lib/types';

interface TuningStore {
  frame: TuningFrame | null;
  connected: boolean;
  set: (f: TuningFrame | null, connected: boolean) => void;
}

export const useTuningStore = create<TuningStore>((set) => ({
  frame: null,
  connected: false,
  set: (frame, connected) => set({ frame, connected }),
}));

export function useFrame(): TuningFrame | null {
  return useTuningStore((s) => s.frame);
}
