import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface NeedleIndicatorProps {
  className?: string;
}

export function NeedleIndicator({ className }: NeedleIndicatorProps) {
  const { tuningData } = useTuningData();

  // Calculer l'angle de l'aiguille basé sur l'écart en cents
  // -50 cents = -90° (gauche), 0 cents = 0° (centre), +50 cents = +90° (droite)
  const getNeedleAngle = () => {
    if (!tuningData) return 0;
    const cents = tuningData.deltaCents;
    // Clamp entre -50 et +50 cents
    const clamped = Math.max(-50, Math.min(50, cents));
    return (clamped / 50) * 90;
  };

  const angle = getNeedleAngle();

  // Déterminer l'état
  const getStatus = () => {
    if (!tuningData) return "idle";
    const absCents = Math.abs(tuningData.deltaCents);
    if (absCents < 3) return "in-tune";
    return tuningData.deltaCents < 0 ? "flat" : "sharp";
  };

  const status = getStatus();

  const statusConfig = {
    idle: { color: "text-gray-400", label: "En attente", bg: "bg-gray-100 dark:bg-gray-800" },
    "in-tune": { color: "text-green-600 dark:text-green-400", label: "Accordé", bg: "bg-green-50 dark:bg-green-900/20" },
    flat: { color: "text-orange-500", label: "Trop grave", bg: "bg-orange-50 dark:bg-orange-900/20" },
    sharp: { color: "text-red-500", label: "Trop aiguë", bg: "bg-red-50 dark:bg-red-900/20" },
  };

  const config = statusConfig[status as keyof typeof statusConfig];

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black dark:text-white">Indicateur d'accordage</h3>
        <span className={cn("text-xs font-medium px-2 py-1 rounded-full", config.bg, config.color)}>
          {config.label}
        </span>
      </div>

      <div className="relative w-full h-48 flex items-center justify-center">
        {/* Cadran circulaire */}
        <div className="relative w-32 h-32">
          {/* Arc de fond */}
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="black/10 dark:white/10"
              strokeWidth="8"
              fill="none"
              className="dark:stroke-white/10"
            />
            {/* Zone verte (accord juste) */}
            <path
              d="M 50 10 A 40 40 0 0 1 70.71 29.29"
              stroke="transparent"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M 70.71 29.29 A 40 40 0 0 1 90 50"
              stroke="#22c55e"
              strokeWidth="8"
              fill="none"
              className="dark:stroke-green-400"
            />
            <path
              d="M 90 50 A 40 40 0 0 1 70.71 70.71"
              stroke="#22c55e"
              strokeWidth="8"
              fill="none"
              className="dark:stroke-green-400"
            />
            <path
              d="M 70.71 70.71 A 40 40 0 0 1 50 90"
              stroke="transparent"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M 50 90 A 40 40 0 0 1 29.29 70.71"
              stroke="transparent"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M 29.29 70.71 A 40 40 0 0 1 10 50"
              stroke="#22c55e"
              strokeWidth="8"
              fill="none"
              className="dark:stroke-green-400"
            />
            <path
              d="M 10 50 A 40 40 0 0 1 29.29 29.29"
              stroke="transparent"
              strokeWidth="8"
              fill="none"
            />
            <path
              d="M 29.29 29.29 A 40 40 0 0 1 50 10"
              stroke="transparent"
              strokeWidth="8"
              fill="none"
            />
          </svg>

          {/* Aiguille */}
          <div
            className={cn(
              "absolute top-1/2 left-1/2 w-1 h-16 origin-top translate-x-[-50%] translate-y-[-100%] needle-transition",
              status === "in-tune" ? "bg-green-600 dark:bg-green-400" : "bg-black dark:bg-white",
            )}
            style={{ transform: `rotate(${angle}deg)` }}
          />
          {/* Centre de l'aiguille */}
          <div className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full bg-black dark:bg-white translate-x-[-50%] translate-y-[-50%] z-10" />
          <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-gray-300 dark:bg-gray-600 translate-x-[-50%] translate-y-[-50%] z-10" />
        </div>

        {/* Indicateurs gauche/droite */}
        <div className="absolute inset-0 flex justify-between px-4">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Grave</span>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Aiguë</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className={cn("text-sm font-medium", config.color)}>
          {tuningData ? config.label : "En attente de mesure…"}
        </p>
        {tuningData && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {tuningData.deltaCents > 0 ? "+" : ""}{tuningData.deltaCents.toFixed(1)} ¢
          </p>
        )}
      </div>
    </div>
  );
}