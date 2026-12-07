import { create } from 'zustand';
import type { SettingsState } from '../lib/types';

interface SettingsStore {
  pi: SettingsState | null;
  // Réglages locaux (jamais envoyés au Pi)
  local: {
    ip: string;
    port: number;
    autoReconnect: boolean;
    language: 'fr' | 'en';
    theme: 'system' | 'light' | 'dark';
    notifications: boolean;
  };
  setPi: (s: SettingsState) => void;
  setLocal: (p: Partial<SettingsStore['local']>) => void;
}

function loadLocal(): SettingsStore['local'] {
  try {
    const raw = localStorage.getItem('accordage-local-settings');
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { ip: '192.168.1.100', port: 8080, autoReconnect: true, language: 'fr', theme: 'system', notifications: true };
}

function persistLocal(l: SettingsStore['local']) {
  try { localStorage.setItem('accordage-local-settings', JSON.stringify(l)); } catch { /* ignore */ }
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  pi: null,
  local: loadLocal(),
  setPi: (pi) => set({ pi }),
  setLocal: (p) => {
    const local = { ...get().local, ...p };
    persistLocal(local);
    set({ local });
  },
})));
