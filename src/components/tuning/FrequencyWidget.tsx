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
    return `${sign}${hz.toFixed(2)}`;
  };

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Fréquence mesurée
        </h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
          Temps réel
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Théorique
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-bold text-black dark:text-white">
              {tuningData ? formatHz(tuningData.fundamentalTheoretical) : "--"}
            </span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Hz</span>
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Mesurée
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-bold text-black dark:text-white">
              {tuningData ? formatHz(tuningData.fundamentalMeasured) : "--"}
            </span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Hz</span>
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Écart Hz
          </span>
          <div className={cn(
            "flex items-baseline gap-1",
            tuningData && Math.abs(tuningData.deltaHz) < 1
              ? "text-green-500 dark:text-green-400"
              : "text-black dark:text-white",
          )}>
            <span className="text-2xl font-mono font-bold">
              {tuningData ? formatDelta(tuningData.deltaHz) : "--"}
            </span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Hz</span>
          </div>
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            Écart cents
          </span>
          <div className={cn(
            "flex items-baseline gap-1",
            tuningData && Math.abs(tuningData.deltaCents) < 5
              ? "text-green-500 dark:text-green-400"
              : "text-black dark:text-white",
          )}>
            <span className="text-2xl font-mono font-bold">
              {tuningData ? tuningData.deltaCents.toFixed(1) : "--"}
            </span>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">¢</span>
          </div>
        </div>
      </div>
    </div>
  );
}