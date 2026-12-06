// Service d'abstraction pour la recherche et gestion des pianos
// Mode mock pour le développement autonome, prêt à recevoir une vraie API

import type { Piano } from "@/lib/types";

const STORAGE_KEY = "piano_tuner_pianos";

// Données mock initiales
const MOCK_PIANOS: Piano[] = [
  {
    id: "1",
    name: "Salon de concert",
    manufacturer: "Steinway & Sons",
    model: "Model D",
    type: "grand",
    lastTuning: "2024-01-15",
    isActive: true,
    createdAt: "2024-01-10T10:00:00Z",
    updatedAt: "2024-01-15T14:30:00Z",
  },
  {
    id: "2",
    name: "Studio d'enregistrement",
    manufacturer: "Yamaha",
    model: "C3",
    type: "grand",
    lastTuning: "2024-02-20",
    isActive: false,
    createdAt: "2024-01-12T09:00:00Z",
    updatedAt: "2024-02-20T11:15:00Z",
  },
  {
    id: "3",
    name: "Piano droit famille",
    manufacturer: "Kawai",
    model: "K-300",
    type: "vertical",
    lastTuning: "2023-11-05",
    isActive: false,
    createdAt: "2024-01-14T16:45:00Z",
    updatedAt: "2023-11-05T09:00:00Z",
  },
];

let pianos: Piano[] = [];

// Initialiser depuis localStorage ou mock
function initPianos(): Piano[] {
  if (typeof window === "undefined") return MOCK_PIANOS;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      pianos = JSON.parse(stored);
      return pianos;
    } catch {
      // fallback vers mock
    }
  }
  pianos = [...MOCK_PIANOS];
  savePianos();
  return pianos;
}

function savePianos() {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pianos));
  window.dispatchEvent(new Event("piano-data-changed"));
}

initPianos();

export const pianoService = {
  // Récupérer tous les pianos
  async getAll(): Promise<Piano[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...pianos]), 300);
    });
  },

  // Récupérer un piano par ID
  async getById(id: string): Promise<Piano | null> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(pianos.find((p) => p.id === id) || null), 300);
    });
  },

  // Récupérer le piano actif
  async getActive(): Promise<Piano | null> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(pianos.find((p) => p.isActive) || null), 300);
    });
  },

  // Créer un nouveau piano
  async create(piano: Omit<Piano, "id" | "createdAt" | "updatedAt">): Promise<Piano> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const now = new Date().toISOString();
        const newPiano: Piano = {
          ...piano,
          id: Date.now().toString(),
          createdAt: now,
          updatedAt: now,
          isActive: false,
        };
        pianos = [...pianos, newPiano];
        savePianos();
        resolve(newPiano);
      }, 400);
    });
  },

  // Mettre à jour un piano
  async update(id: string, updates: Partial<Piano>): Promise<Piano | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = pianos.findIndex((p) => p.id === id);
        if (index === -1) {
          resolve(null);
          return;
        }
        pianos[index] = { ...pianos[index], ...updates, updatedAt: new Date().toISOString() };
        savePianos();
        resolve(pianos[index]);
      }, 400);
    });
  },

  // Supprimer un piano
  async delete(id: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = pianos.findIndex((p) => p.id === id);
        if (index === -1) {
          resolve(false);
          return;
        }
        pianos = pianos.filter((p) => p.id !== id);
        savePianos();
        resolve(true);
      }, 400);
    });
  },

  // Définir le piano actif
  async setActive(id: string): Promise<Piano | null> {
    return new Promise((resolve) => {
      setTimeout(() => {
        pianos = pianos.map((p) => ({
          ...p,
          isActive: p.id === id,
        }));
        savePianos();
        const active = pianos.find((p) => p.id === id);
        resolve(active || null);
      }, 400);
    });
  },

  // Rechercher des pianos (mock - prêt pour vraie API)
  async search(query: string): Promise<Piano[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const results = pianos.filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.manufacturer.toLowerCase().includes(query.toLowerCase()) ||
            p.model.toLowerCase().includes(query.toLowerCase())
        );
        resolve(results);
      }, 500);
    });
  },
};