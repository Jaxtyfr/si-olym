import * as React from "react";
import { DeltaGauge } from "@/components/DeltaGauge";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface NeedleIndicatorProps {
  className?: string;
}

export function NeedleIndicator({ className }: NeedleIndicatorProps) {
  const { tuningData } = useTuningData();
  const status = !tuningData ? "idle" : Math.abs(tuningData.deltaCents) < 3 ? "in-tune" : tuningData.deltaCents < 0 ? "flat" : "sharp";

  const statusConfig = {
    idle: { color: "text-gray-400", label: "En attente", dot: "bg-gray-400" },
    "in-tune": { color: "text-green-500", label: "Accordé", dot: "bg-green-500" },
    flat: { color: "text-orange-500", label: "Trop grave", dot: "bg-orange-500" },
    sharp: { color: "text-red-500", label: "Trop aiguë", dot: "bg-red-500" },
  };
  const config = statusConfig[status];

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Indicateur d'accordage
        </h3>
        <span className={cn("text-xs font-medium px-3 py-1.5 rounded-full", config.dot, config.color)}>
          {config.label}
        </span>
      </div>

      <DeltaGauge
        measured={tuningData?.fundamentalMeasured}
        target={tuningData?.fundamentalTheoretical ?? 0}
      />

      <div className="mt-4 text-center">
        <span className={cn(
          "text-4xl font-mono font-bold tracking-tight",
          status === "in-tune" ? "text-green-500 dark:text-green-400" : "text-black dark:text-white",
        )}>
          {tuningData ? (tuningData.deltaCents > 0 ? "+" : "") + tuningData.deltaCents.toFixed(1) : "--"}
        </span>
        <span className="ml-1 text-xs font-medium text-gray-500 dark:text-gray-400">¢</span>
        <p className={cn("text-xs font-medium mt-1", config.color)}>
          {tuningData ? config.label : "En attente de mesure…"}
        </p>
      </div>
    </div>
  );
}
