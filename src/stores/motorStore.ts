import { create } from 'zustand';
import type { MotorState } from '../lib/types';

interface MotorStore {
  state: MotorState | null;
  set: (s: MotorState) => void;
}

export const useMotorStore = create<MotorStore>((set) => ({
  state: null,
  set: (state) => set({ state }),
})));
