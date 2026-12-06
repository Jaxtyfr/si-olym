import * as React from "react";
import { useActivePiano } from "@/hooks/useActivePiano";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PianoSummaryProps {
  className?: string;
}

export function PianoSummary({ className }: PianoSummaryProps) {
  const { activePiano } = useActivePiano();

  if (!activePiano) {
    return (
      <div className={cn("glass-card p-6 text-center", className)}>
        <div className="w-12 h-12 rounded-xl bg-black/10 dark:bg-white/10 flex items-center justify-center mx-auto mb-4">
          <PianoIcon className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="text-sm font-semibold text-black dark:text-white mb-2">
          Aucun piano sélectionné
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Veuillez sélectionner un piano depuis la page Piano.
        </p>
      </div>
    );
  }

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
            Piano sélectionné
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {activePiano.manufacturer} • {activePiano.model}
          </p>
        </div>
        <Badge variant="secondary">
          {activePiano.type === "grand" ? "Queue" : "Droit"}
        </Badge>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-sm text-gray-500 dark:text-gray-400">Nom</span>
          <span className="text-sm font-medium text-black dark:text-white">{activePiano.name}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-sm text-gray-500 dark:text-gray-400">Dernier accordage</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {activePiano.lastTuning || "Non accordé"}
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-sm text-gray-500 dark:text-gray-400">Statut</span>
          <span className="text-xs font-medium bg-green-500/10 dark:bg-green-500/20 text-green-500 dark:text-green-400 px-2 py-1 rounded-full">
            Prêt pour accordage
          </span>
        </div>
      </div>
    </div>
  );
}

function PianoIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4a2 2 0 100 4h16a2 2 0 100-4H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8v8a2 2 0 002 2h8a2 2 0 002-2V8z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
    </svg>
  );
}