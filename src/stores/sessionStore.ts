import { create } from 'zustand';
import type { SessionState, SessionPlan } from '../lib/types';

interface SessionStore {
  session: SessionState | null;
  plan: SessionPlan | null;
  setSession: (s: SessionState) => void;
  setPlan: (p: SessionPlan) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  session: null,
  plan: null,
  setSession: (session) => set({ session }),
  setPlan: (plan) => set({ plan }),
})));
