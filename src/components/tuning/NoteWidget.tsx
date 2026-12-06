import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface NoteWidgetProps {
  className?: string;
}

export function NoteWidget({ className }: NoteWidgetProps) {
  const { tuningData } = useTuningData();

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Identification de la note
        </h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
          Note détectée
        </span>
      </div>

      <div className="text-center">
        <div className="text-5xl font-bold text-black dark:text-white tracking-tight">
          {tuningData ? tuningData.note.name : "--"}{tuningData ? tuningData.note.octave : ""}
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between items-center px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5">
            <span className="text-sm text-gray-500 dark:text-gray-400">Fréquence théorique</span>
            <span className="text-sm font-mono font-medium text-black dark:text-white">
              {tuningData ? tuningData.note.frequency.toFixed(2) : "--"} Hz
            </span>
          </div>
          <div className="flex justify-between items-center px-4 py-2 rounded-xl bg-black/5 dark:bg-white/5">
            <span className="text-sm text-gray-500 dark:text-gray-400">Fréquence mesurée</span>
            <span className="text-sm font-mono font-medium text-black dark:text-white">
              {tuningData ? tuningData.measuredFrequency.toFixed(2) : "--"} Hz
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}