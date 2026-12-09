import * as React from "react";
import { PianoSummary } from "@/components/commands/PianoSummary";
import { TuningSelector } from "@/components/commands/TuningSelector";
import { SessionConfig } from "@/components/commands/SessionConfig";
import { MotorControls } from "@/components/commands/MotorControls";
import { LaunchCard } from "@/components/commands/LaunchCard";
import { ConnectionDot } from "@/components/ConnectionDot";

export default function Commandes() {
  return (
    <div className="min-h-dvh bg-background pb-[140px]">
      <div className="w-full px-5 pt-0 pb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Commandes</h1>
            <p className="text-sm text-gray-400">Configurez et pilotez l'accordage de votre piano</p>
          </div>
          <ConnectionDot />
        </div>

        <div className="space-y-4">
          <div className="glass-card p-4">
            <PianoSummary />
          </div>
          <div className="glass-card p-4">
            <TuningSelector />
          </div>
          <div className="glass-card p-4">
            <SessionConfig />
          </div>
          <div className="glass-card p-4">
            <MotorControls />
          </div>
          <div className="glass-card p-4">
            <LaunchCard />
          </div>
        </div>
      </div>
    </div>
  );
}
