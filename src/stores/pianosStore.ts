import { create } from 'zustand';
import type { CatalogEntry, Piano, TuningHistoryRecord } from '../lib/types';

interface PianosStore {
  pianos: Piano[];
  selectedId: string | null;
  catalogResults: CatalogEntry[];
  history: TuningHistoryRecord[];
  appliedTuning: { mode: string; a4_hz?: number; history_id?: string } | null;
  set: (p: Partial<PianosStore>) => void;
}

export const usePianosStore = create<PianosStore>((set) => ({
  pianos: [],
  selectedId: null,
  catalogResults: [],
  history: [],
  appliedTuning: null,
  set: (p) => set(p),
})));
