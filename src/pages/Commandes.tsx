import * as React from "react";
import { PianoSummary } from "@/components/commands/PianoSummary";
import { TuningSelector } from "@/components/commands/TuningSelector";
import { SessionConfig } from "@/components/commands/SessionConfig";
import { MotorControls } from "@/components/commands/MotorControls";
import { LaunchButton } from "@/components/commands/LaunchButton";

export default function Commandes() {
  return (
    <div className="min-h-dvh bg-background safe-area-bottom pb-28">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-black dark:text-white tracking-tight">
            Commandes
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Configurez et pilotez l'accordage de votre piano
          </p>
        </div>

        <div className="space-y-4">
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