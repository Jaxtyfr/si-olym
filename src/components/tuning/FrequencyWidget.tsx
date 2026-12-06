import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface FrequencyWidgetProps {
  className?: string;
}

export function FrequencyWidget({ className }: FrequencyWidgetProps) {
  const { tuningData } = useTuningData();

  const formatHz = (hz: number) => hz.toFixed(2);
  const formatDelta = (hz: number) => {
    const sign = hz >= 0 ? "+" : "";
    return `${sign}${hz.toFixed(2)} Hz`;
  };

  return (
    <div className={cn("glass-card space-y-4", className)}>
      <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
        <h3 className="text-sm font-semibold text-black dark:text-white">Fréquence mesurée</h3>
        <span className="text-xs font-mono text-gray-400">en temps réel</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Fondamentale théorique</span>
          <div className="text-xl font-mono font-bold text-black dark:text-white">
            {tuningData ? formatHz(tuningData.fundamentalTheoretical) : "--"} Hz
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Fondamentale mesurée</span>
          <div className="text-xl font-mono font-bold text-black dark:text-white">
            {tuningData ? formatHz(tuningData.fundamentalMeasured) : "--"} Hz
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Écart Hz</span>
          <div className={cn(
            "text-xl font-mono font-bold",
            tuningData && Math.abs(tuningData.deltaHz) < 1
              ? "text-green-600 dark:text-green-400"
              : "text-black dark:text-white",
          )}>
            {tuningData ? formatDelta(tuningData.deltaHz) : "--"}
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Écart cents</span>
          <div className={cn(
            "text-xl font-mono font-bold",
            tuningData && Math.abs(tuningData.deltaCents) < 5
              ? "text-green-600 dark:text-green-400"
              : "text-black dark:text-white",
          )}>
            {tuningData ? tuningData.deltaCents.toFixed(1) : "--"} ¢
          </div>
        </div>
      </div>
    </div>
  );
}