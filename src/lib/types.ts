// Types partagés pour l'application d'accordage de piano

export type NoteName = "DO" | "DO#" | "RE" | "RE#" | "MI" | "FA" | "FA#" | "SOL" | "SOL#" | "LA" | "LA#" | "SI";

export interface Note {
  name: NoteName;
  octave: number;
  frequency: number; // fréquence théorique en Hz
}

export interface TuningData {
  fundamentalTheoretical: number; // Hz
  fundamentalMeasured: number; // Hz
  deltaHz: number; // écart en Hz
  deltaCents: number; // écart en cents
  note: Note;
  measuredFrequency: number; // Hz
  timestamp: number;
}

export interface Harmonic {
  number: number;
  frequency: number; // Hz
  amplitude: number; // 0-1
  contribution: number; // 0-100 %
}

export interface SystemStatus {
  microphone: "connected" | "disconnected" | "error";
  signalQuality: "good" | "medium" | "poor" | "disconnected";
  rpiCommunication: "connected" | "disconnected" | "error";
  motor: "idle" | "active" | "error";
  frequencyMeasurement: "idle" | "measuring" | "error";
}

export interface MotorState {
  direction: "cw" | "ccw" | "stopped";
  position: number; // en pas
  isMoving: boolean;
  mode: "manual" | "automatic";
}

export interface TuningSession {
  pianoId: string;
  currentNoteIndex: number;
  totalNotes: number;
  tunedNotes: string[];
  remainingNotes: string[];
  progress: number; // 0-100
  startTime?: number;
  endTime?: number;
}

export interface Piano {
  id: string;
  name: string;
  manufacturer: string;
  model: string;
  type: "vertical" | "grand";
  lastTuning?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionState {
  status: "connected" | "disconnected" | "connecting" | "error";
  ipAddress: string;
  port: number;
  lastConnected?: string;
  autoReconnect: boolean;
}

export interface AppSettings {
  audio: {
    inputDevice: string;
    sampleRate: number;
    bufferSize: number;
  };
  detection: {
    minConfidence: number;
    fftSize: number;
    smoothing: number;
  };
  tuning: {
    referenceFrequency: number; // La4 en Hz, default 440
    temperament: "equal" | "just" | "meantone";
    stretch: number;
  };
  motor: {
    stepsPerRevolution: number;
    maxSpeed: number;
    acceleration: number;
  };
  connection: ConnectionState;
  general: {
    language: "fr" | "en";
    theme: "light" | "dark" | "system";
    notifications: boolean;
  };
}