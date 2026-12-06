import * as React from "react";
import { PianoSummary } from "@/components/commands/PianoSummary";
import { TuningSelector } from "@/components/commands/TuningSelector";
import { SessionConfig } from "@/components/commands/SessionConfig";
import { MotorControls } from "@/components/commands/MotorControls";
import { LaunchButton } from "@/components/commands/LaunchButton";
import { GlassPanel } from "@/components/GlassPanel";

export default function Commandes() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black dark:text-white">Commandes</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Configurez et pilotez l'accordage de votre piano
          </p>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <PianoSummary />
          </div>

          <div className="glass-card p-6">
            <TuningSelector />
          </div>

          <div className="glass-card p-6">
            <SessionConfig />
          </div>

          <div className="glass-card p-6">
            <MotorControls />
          </div>

          <div className="glass-card p-6">
            <LaunchButton />
          </div>
        </div>
      </div>
    </div>
  );
}