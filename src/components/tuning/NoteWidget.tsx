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
        <h3 className="text-sm font-semibold text-black dark:text-white">Identification de la note</h3>
        <span className="text-xs text-gray-500 dark:text-gray-400">Note détectée</span>
      </div>

      <div className="text-center">
        <div className="text-6xl font-bold text-black dark:text-white tracking-tight">
          {tuningData ? tuningData.note.name : "--"}{tuningData ? tuningData.note.octave : ""}
        </div>
        <div className="mt-2 space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Théorique</span>
            <span className="font-mono text-black dark:text-white">
              {tuningData ? tuningData.note.frequency.toFixed(2) : "--"} Hz
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Mesurée</span>
            <span className="font-mono text-black dark:text-white">
              {tuningData ? tuningData.measuredFrequency.toFixed(2) : "--"} Hz
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}