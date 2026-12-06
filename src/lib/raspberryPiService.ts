// Service d'abstraction pour la communication avec le Raspberry Pi
// WebSocket / HTTP avec mode mock pour le développement autonome
// Variable d'environnement pour basculer entre mock et réel

import type { TuningData, SystemStatus, MotorState, ConnectionState } from "@/lib/types";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false"; // par défaut mock = true

// Fréquences des notes (La4 = 440 Hz)
const NOTE_FREQUENCIES: Record<string, number> = {
  "C0": 16.35, "C#0": 17.32, "D0": 18.35, "D#0": 19.45, "E0": 20.60, "F0": 21.83, "F#0": 23.12, "G0": 24.50, "G#0": 25.96, "A0": 27.50, "A#0": 29.14, "B0": 30.87,
  "C1": 32.70, "C#1": 34.65, "D1": 36.71, "D#1": 38.89, "E1": 41.20, "F1": 43.65, "F#1": 46.25, "G1": 49.00, "G#1": 51.91, "A1": 55.00, "A#1": 58.27, "B1": 61.74,
  "C2": 65.41, "C#2": 69.30, "D2": 73.42, "D#2": 77.78, "E2": 82.41, "F2": 87.31, "F#2": 92.50, "G2": 98.00, "G#2": 103.83, "A2": 110.00, "A#2": 116.54, "B2": 123.47,
  "C3": 130.81, "C#3": 138.59, "D3": 146.83, "D#3": 155.56, "E3": 164.81, "F3": 174.61, "F#3": 185.00, "G3": 196.00, "G#3": 207.65, "A3": 220.00, "A#3": 233.08, "B3": 246.94,
  "C4": 261.63, "C#4": 277.18, "D4": 293.66, "D#4": 311.13, "E4": 329.63, "F4": 349.23, "F#4": 369.99, "G4": 392.00, "G#4": 415.30, "A4": 440.00, "A#4": 466.16, "B4": 493.88,
  "C5": 523.25, "C#5": 554.37, "D5": 587.33, "D#5": 622.25, "E5": 659.25, "F5": 698.46, "F#5": 739.99, "G5": 783.99, "G#5": 830.61, "A5": 880.00, "A#5": 932.33, "B5": 987.77,
  "C6": 1046.50, "C#6": 1108.73, "D6": 1174.66, "D#6": 1244.51, "E6": 1318.51, "F6": 1396.91, "F#6": 1479.98, "G6": 1567.98, "G#6": 1661.22, "A6": 1760.00, "A#6": 1864.66, "B6": 1975.53,
  "C7": 2093.00, "C#7": 2217.46, "D7": 2349.32, "D#7": 2489.02, "E7": 2637.02, "F7": 2793.83, "F#7": 2959.96, "G7": 3135.96, "G#7": 3322.44, "A7": 3520.00, "A#7": 3729.31, "B7": 3951.07,
  "C8": 4186.01,
};

const NOTE_NAMES: Record<string, { name: string; octave: number }> = {
  "C0": { name: "DO", octave: 0 }, "C#0": { name: "DO#", octave: 0 }, "D0": { name: "RE", octave: 0 }, "D#0": { name: "RE#", octave: 0 }, "E0": { name: "MI", octave: 0 }, "F0": { name: "FA", octave: 0 }, "F#0": { name: "FA#", octave: 0 }, "G0": { name: "SOL", octave: 0 }, "G#0": { name: "SOL#", octave: 0 }, "A0": { name: "LA", octave: 0 }, "A#0": { name: "LA#", octave: 0 }, "B0": { name: "SI", octave: 0 },
  "C1": { name: "DO", octave: 1 }, "C#1": { name: "DO#", octave: 1 }, "D1": { name: "RE", octave: 1 }, "D#1": { name: "RE#", octave: 1 }, "E1": { name: "MI", octave: 1 }, "F1": { name: "FA", octave: 1 }, "F#1": { name: "FA#", octave: 1 }, "G1": { name: "SOL", octave: 1 }, "G#1": { name: "SOL#", octave: 1 }, "A1": { name: "LA", octave: 1 }, "A#1": { name: "LA#", octave: 1 }, "B1": { name: "SI", octave: 1 },
  "C2": { name: "DO", octave: 2 }, "C#2": { name: "DO#", octave: 2 }, "D2": { name: "RE", octave: 2 }, "D#2": { name: "RE#", octave: 2 }, "E2": { name: "MI", octave: 2 }, "F2": { name: "FA", octave: 2 }, "F#2": { name: "FA#", octave: 2 }, "G2": { name: "SOL", octave: 2 }, "G#2": { name: "SOL#", octave: 2 }, "A2": { name: "LA", octave: 2 }, "A#2": { name: "LA#", octave: 2 }, "B2": { name: "SI", octave: 2 },
  "C3": { name: "DO", octave: 3 }, "C#3": { name: "DO#", octave: 3 }, "D3": { name: "RE", octave: 3 }, "D#3": { name: "RE#", octave: 3 }, "E3": { name: "MI", octave: 3 }, "F3": { name: "FA", octave: 3 }, "F#3": { name: "FA#", octave: 3 }, "G3": { name: "SOL", octave: 3 }, "G#3": { name: "SOL#", octave: 3 }, "A3": { name: "LA", octave: 3 }, "A#3": { name: "LA#", octave: 3 }, "B3": { name: "SI", octave: 3 },
  "C4": { name: "DO", octave: 4 }, "C#4": { name: "DO#", octave: 4 }, "D4": { name: "RE", octave: 4 }, "D#4": { name: "RE#", octave: 4 }, "E4": { name: "MI", octave: 4 }, "F4": { name: "FA", octave: 4 }, "F#4": { name: "FA#", octave: 4 }, "G4": { name: "SOL", octave: 4 }, "G#4": { name: "SOL#", octave: 4 }, "A4": { name: "LA", octave: 4 }, "A#4": { name: "LA#", octave: 4 }, "B4": { name: "SI", octave: 4 },
  "C5": { name: "DO", octave: 5 }, "C#5": { name: "DO#", octave: 5 }, "D5": { name: "RE", octave: 5 }, "D#5": { name: "RE#", octave: 5 }, "E5": { name: "MI", octave: 5 }, "F5": { name: "FA", octave: 5 }, "F#5": { name: "FA#", octave: 5 }, "G5": { name: "SOL", octave: 5 }, "G#5": { name: "SOL#", octave: 5 }, "A5": { name: "LA", octave: 5 }, "A#5": { name: "LA#", octave: 5 }, "B5": { name: "SI", octave: 5 },
  "C6": { name: "DO", octave: 6 }, "C#6": { name: "DO#", octave: 6 }, "D6": { name: "RE", octave: 6 }, "D#6": { name: "RE#", octave: 6 }, "E6": { name: "MI", octave: 6 }, "F6": { name: "FA", octave: 6 }, "F#6": { name: "FA#", octave: 6 }, "G6": { name: "SOL", octave: 6 }, "G#6": { name: "SOL#", octave: 6 }, "A6": { name: "LA", octave: 6 }, "A#6": { name: "LA#", octave: 6 }, "B6": { name: "SI", octave: 6 },
  "C7": { name: "DO", octave: 7 }, "C#7": { name: "DO#", octave: 7 }, "D7": { name: "RE", octave: 7 }, "D#7": { name: "RE#", octave: 7 }, "E7": { name: "MI", octave: 7 }, "F7": { name: "FA", octave: 7 }, "F#7": { name: "FA#", octave: 7 }, "G7": { name: "SOL", octave: 7 }, "G#7": { name: "SOL#", octave: 7 }, "A7": { name: "LA", octave: 7 }, "A#7": { name: "LA#", octave: 7 }, "B7": { name: "SI", octave: 7 },
  "C8": { name: "DO", octave: 8 },
};

function frequencyToNote(frequency: number): { name: string; octave: number; theoreticalFreq: number } | null {
  let closestNote = null;
  let minDiff = Infinity;

  for (const [noteKey, freq] of Object.entries(NOTE_FREQUENCIES)) {
    const diff = Math.abs(frequency - freq);
    if (diff < minDiff) {
      minDiff = diff;
      closestNote = { ...NOTE_NAMES[noteKey], theoreticalFreq: freq };
    }
  }

  return closestNote;
}

function hzToCents(f1: number, f2: number): number {
  return 1200 * Math.log2(f1 / f2);
}

// --- Mock data generation ---

let mockNoteIndex = 0;
const mockNotes = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];

function generateMockTuningData(): TuningData {
  const noteKey = mockNotes[mockNoteIndex % mockNotes.length];
  const noteInfo = frequencyToNote(NOTE_FREQUENCIES[noteKey]);
  const theoretical = NOTE_FREQUENCIES[noteKey];
  // Simuler une mesure avec un petit écart aléatoire
  const measured = theoretical + (Math.random() - 0.5) * 4; // ±2 Hz
  const deltaHz = measured - theoretical;
  const deltaCents = hzToCents(measured, theoretical);

  mockNoteIndex = (mockNoteIndex + 1) % mockNotes.length;

  return {
    fundamentalTheoretical: theoretical,
    fundamentalMeasured: measured,
    deltaHz,
    deltaCents,
    note: {
      name: noteInfo?.name as any,
      octave: noteInfo?.octave ?? 4,
      frequency: theoretical,
    },
    measuredFrequency: measured,
    timestamp: Date.now(),
  };
}

function generateMockSystemStatus(): SystemStatus {
  return {
    microphone: Math.random() > 0.1 ? "connected" : "disconnected",
    signalQuality: Math.random() > 0.2 ? "good" : Math.random() > 0.5 ? "medium" : "poor",
    rpiCommunication: Math.random() > 0.05 ? "connected" : "disconnected",
    motor: Math.random() > 0.1 ? "idle" : "active",
    frequencyMeasurement: "measuring",
  };
}

function generateMockMotorState(): MotorState {
  return {
    direction: "stopped",
    position: Math.floor(Math.random() * 1000),
    isMoving: Math.random() > 0.8,
    mode: "automatic",
  };
}

// --- WebSocket / HTTP real implementation (stub, ready for real integration) ---

class RealRaspberryPiService {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private listeners: Array<(data: TuningData) => void> = [];
  private statusListeners: Array<(status: SystemStatus) => void> = [];
  private motorListeners: Array<(state: MotorState) => void> = [];
  private connectionListeners: Array<(state: ConnectionState) => void> = [];
  private connectionState: ConnectionState = {
    status: "disconnected",
    ipAddress: "",
    port: 8080,
    autoReconnect: true,
  };

  connect(ipAddress: string, port: number): void {
    this.connectionState = { status: "connecting", ipAddress, port, autoReconnect: true };
    this.notifyConnectionListeners();

    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      this.ws = new WebSocket(`${protocol}//${ipAddress}:${port}`);

      this.ws.onopen = () => {
        this.connectionState.status = "connected";
        this.connectionState.lastConnected = new Date().toISOString();
        this.notifyConnectionListeners();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "tuning") {
            const tuningData: TuningData = data.payload;
            this.notifyTuningListeners(tuningData);
          } else if (data.type === "status") {
            this.notifyStatusListeners(data.payload);
          } else if (data.type === "motor") {
            this.notifyMotorListeners(data.payload);
          }
        } catch {
          // ignore malformed messages
        }
      };

      this.ws.onclose = () => {
        this.ws = null;
        this.connectionState.status = "disconnected";
        this.notifyConnectionListeners();
        if (this.connectionState.autoReconnect) {
          this.reconnectTimer = window.setTimeout(() => {
            this.connect(ipAddress, port);
          }, 3000);
        }
      };

      this.ws.onerror = () => {
        this.connectionState.status = "error";
        this.notifyConnectionListeners();
      };
    } catch {
      this.connectionState.status = "error";
      this.notifyConnectionListeners();
    }
  }

  disconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.connectionState.status = "disconnected";
    this.notifyConnectionListeners();
  }

  sendCommand(command: string, payload?: any): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ command, payload, timestamp: Date.now() }));
    }
  }

  onTuningData(listener: (data: TuningData) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  onStatusChange(listener: (status: SystemStatus) => void): () => void {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter((l) => l !== listener);
    };
  }

  onMotorStateChange(listener: (state: MotorState) => void): () => void {
    this.motorListeners.push(listener);
    return () => {
      this.motorListeners = this.motorListeners.filter((l) => l !== listener);
    };
  }

  onConnectionChange(listener: (state: ConnectionState) => void): () => void {
    this.connectionListeners.push(listener);
    return () => {
      this.connectionListeners = this.connectionListeners.filter((l) => l !== listener);
    };
  }

  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  private notifyTuningListeners(data: TuningData) {
    this.listeners.forEach((l) => l(data));
  }

  private notifyStatusListeners(status: SystemStatus) {
    this.statusListeners.forEach((l) => l(status));
  }

  private notifyMotorListeners(state: MotorState) {
    this.motorListeners.forEach((l) => l(state));
  }

  private notifyConnectionListeners() {
    this.connectionListeners.forEach((l) => l(this.connectionState));
  }
}

// --- Mock implementation ---

class MockRaspberryPiService {
  private tuningInterval: number | null = null;
  private statusInterval: number | null = null;
  private motorInterval: number | null = null;
  private listeners: Array<(data: TuningData) => void> = [];
  private statusListeners: Array<(status: SystemStatus) => void> = [];
  private motorListeners: Array<(state: MotorState) => void> = [];
  private connectionListeners: Array<(state: ConnectionState) => void> = [];
  private connectionState: ConnectionState = {
    status: "connected",
    ipAddress: "192.168.1.100",
    port: 8080,
    lastConnected: new Date().toISOString(),
    autoReconnect: true,
  };

  connect(ipAddress: string, port: number): void {
    this.connectionState = { status: "connected", ipAddress, port, lastConnected: new Date().toISOString(), autoReconnect: true };
    this.notifyConnectionListeners();
    this.startMockStreams();
  }

  disconnect(): void {
    this.stopMockStreams();
    this.connectionState.status = "disconnected";
    this.notifyConnectionListeners();
  }

  sendCommand(command: string, payload?: any): void {
    console.log(`[Mock] Command sent: ${command}`, payload);
  }

  onTuningData(listener: (data: TuningData) => void): () => void {
    this.listeners.push(listener);
    // Envoyer immédiatement une donnée
    listener(generateMockTuningData());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  onStatusChange(listener: (status: SystemStatus) => void): () => void {
    this.statusListeners.push(listener);
    listener(generateMockSystemStatus());
    return () => {
      this.statusListeners = this.statusListeners.filter((l) => l !== listener);
    };
  }

  onMotorStateChange(listener: (state: MotorState) => void): () => void {
    this.motorListeners.push(listener);
    listener(generateMockMotorState());
    return () => {
      this.motorListeners = this.motorListeners.filter((l) => l !== listener);
    };
  }

  onConnectionChange(listener: (state: ConnectionState) => void): () => void {
    this.connectionListeners.push(listener);
    listener(this.connectionState);
    return () => {
      this.connectionListeners = this.connectionListeners.filter((l) => l !== listener);
    };
  }

  getConnectionState(): ConnectionState {
    return { ...this.connectionState };
  }

  private startMockStreams() {
    this.tuningInterval = window.setInterval(() => {
      const data = generateMockTuningData();
      this.notifyTuningListeners(data);
    }, 1000);

    this.statusInterval = window.setInterval(() => {
      const status = generateMockSystemStatus();
      this.notifyStatusListeners(status);
    }, 2000);

    this.motorInterval = window.setInterval(() => {
      const state = generateMockMotorState();
      this.notifyMotorListeners(state);
    }, 3000);
  }

  private stopMockStreams() {
    if (this.tuningInterval) clearInterval(this.tuningInterval);
    if (this.statusInterval) clearInterval(this.statusInterval);
    if (this.motorInterval) clearInterval(this.motorInterval);
    this.tuningInterval = null;
    this.statusInterval = null;
    this.motorInterval = null;
  }

  private notifyTuningListeners(data: TuningData) {
    this.listeners.forEach((l) => l(data));
  }

  private notifyStatusListeners(status: SystemStatus) {
    this.statusListeners.forEach((l) => l(status));
  }

  private notifyMotorListeners(state: MotorState) {
    this.motorListeners.forEach((l) => l(state));
  }

  private notifyConnectionListeners() {
    this.connectionListeners.forEach((l) => l(this.connectionState));
  }
}

// --- Service exporté (choix mock ou réel selon env) ---

const service = USE_MOCK ? new MockRaspberryPiService() : new RealRaspberryPiService();

export const raspberryPiService = {
  connect: (ipAddress: string, port: number) => service.connect(ipAddress, port),
  disconnect: () => service.disconnect(),
  sendCommand: (command: string, payload?: any) => service.sendCommand(command, payload),
  onTuningData: (listener: (data: TuningData) => void) => service.onTuningData(listener),
  onStatusChange: (listener: (status: SystemStatus) => void) => service.onStatusChange(listener),
  onMotorStateChange: (listener: (state: MotorState) => void) => service.onMotorStateChange(listener),
  onConnectionChange: (listener: (state: ConnectionState) => void) => service.onConnectionChange(listener),
  getConnectionState: () => service.getConnectionState(),
  isMock: () => USE_MOCK,
};