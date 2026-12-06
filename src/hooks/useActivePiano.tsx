import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Piano } from "@/lib/types";
import { pianoService } from "@/lib/pianoService";

const STORAGE_KEY = "piano_tuner_active_piano";

interface ActivePianoContextType {
  activePiano: Piano | null;
  setActivePiano: (pianoId: string) => Promise<void>;
  clearActivePiano: () => void;
  isLoading: boolean;
}

const ActivePianoContext = createContext<ActivePianoContextType | undefined>(undefined);

export function ActivePianoProvider({ children }: { children: React.ReactNode }) {
  const [activePiano, setActivePianoState] = useState<Piano | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Charger le piano actif depuis localStorage au démarrage
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      pianoService.getById(stored).then((piano) => {
        if (piano) {
          setActivePianoState(piano);
        }
        setIsLoading(false);
      });
    } else {
      // Sinon, prendre le premier piano marqué comme actif
      pianoService.getActive().then((piano) => {
        if (piano) {
          setActivePianoState(piano);
          localStorage.setItem(STORAGE_KEY, piano.id);
        }
        setIsLoading(false);
      });
    }
  }, []);

  const setActivePiano = useCallback(async (pianoId: string) => {
    const piano = await pianoService.setActive(pianoId);
    if (piano) {
      setActivePianoState(piano);
      localStorage.setItem(STORAGE_KEY, pianoId);
    }
  }, []);

  const clearActivePiano = useCallback(() => {
    setActivePianoState(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <ActivePianoContext.Provider value={{ activePiano, setActivePiano, clearActivePiano, isLoading }}>
      {children}
    </ActivePianoContext.Provider>
  );
}

export function useActivePiano() {
  const context = useContext(ActivePianoContext);
  if (!context) {
    throw new Error("useActivePiano must be used within an ActivePianoProvider");
  }
  return context;
}