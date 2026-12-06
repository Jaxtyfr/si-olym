import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface NeedleIndicatorProps {
  className?: string;
}

export function NeedleIndicator({ className }: NeedleIndicatorProps) {
  const { tuningData } = useTuningData();

  // Angle de l'aiguille: -50 cents = -110° (gauche), 0 = 0° (centre), +50 = +110° (droite)
  const getNeedleAngle = () => {
    if (!tuningData) return 0;
    const cents = tuningData.deltaCents;
    const clamped = Math.max(-50, Math.min(50, cents));
    return (clamped / 50) * 110;
  };

  const angle = getNeedleAngle();

  // État visuel
  const getStatus = () => {
    if (!tuningData) return "idle";
    const absCents = Math.abs(tuningData.deltaCents);
    if (absCents < 3) return "in-tune";
    return tuningData.deltaCents < 0 ? "flat" : "sharp";
  };

  const status = getStatus();

  const statusConfig = {
    idle: { color: "text-gray-400", label: "En attente", dot: "bg-gray-400" },
    "in-tune": { color: "text-green-500", label: "Accordé", dot: "bg-green-500" },
    flat: { color: "text-orange-500", label: "Trop grave", dot: "bg-orange-500" },
    sharp: { color: "text-red-500", label: "Trop aiguë", dot: "bg-red-500" },
  };

  const config = statusConfig[status as keyof typeof statusConfig];

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Indicateur d'accordage
        </h3>
        <span className={cn("text-xs font-medium px-3 py-1.5 rounded-full", config.dot, config.color.replace("text", "text"))}>
          {config.label}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center">
        {/* Cadran circulaire */}
        <div className="relative w-48 h-48">
          {/* Cercle de fond subtil */}
          <circle
            cx="120"
            cy="120"
            r="100"
            stroke="black/8 dark:white/8"
            strokeWidth="10"
            fill="none"
            className="dark:stroke-white/8"
          />

          {/* Zone verte centrale (accord juste) — arc de -15° à +15° autour du haut */}
          <path
            d="M 120 20 A 100 100 0 0 1 206.6 43.4"
            stroke="transparent"
            strokeWidth="10"
            fill="none"
          />
          <path
            d="M 206.6 43.4 A 100 100 0 0 1 220 120"
            stroke="#22c55e"
            strokeWidth="10"
            fill="none"
            className="dark:stroke-green-400"
            strokeLinecap="round"
          />
          <path
            d="M 220 120 A 100 100 0 0 1 206.6 196.6"
            stroke="#22c55e"
            strokeWidth="10"
            fill="none"
            className="dark:stroke-green-400"
            strokeLinecap="round"
          />
          <path
            d="M 206.6 196.6 A 100 100 0 0 1 120 220"
            stroke="transparent"
            strokeWidth="10"
            fill="none"
          />
          <path
            d="M 120 220 A 100 100 0 0 1 33.4 196.6"
            stroke="transparent"
            strokeWidth="10"
            fill="none"
          />
          <path
            d="M 33.4 196.6 A 100 100 0 0 1 20 120"
            stroke="#22c55e"
            strokeWidth="10"
            fill="none"
            className="dark:stroke-green-400"
            strokeLinecap="round"
          />
          <path
            d="M 20 120 A 100 100 0 0 1 33.4 43.4"
            stroke="#22c55e"
            strokeWidth="10"
            fill="none"
            className="dark:stroke-green-400"
            strokeLinecap="round"
          />
          <path
            d="M 33.4 43.4 A 100 100 0 0 1 120 20"
            stroke="transparent"
            strokeWidth="10"
            fill="none"
          />

          {/* Aiguille */}
          <g
            className={cn("origin-[120px_120px] needle-transition")}
            style={{ transform: `rotate(${angle}deg)` }}
          >
            {/* Tige de l'aiguille */}
            <line
              x1="120"
              y1="120"
              x2="120"
              y2="30"
              stroke="black dark:white"
              strokeWidth="4"
              strokeLinecap="round"
              className={cn(
                status === "in-tune" ? "text-green-500 dark:text-green-400" : "text-black dark:text-white",
              )}
            />
            {/* Contrepoids */}
            <circle
              cx="120"
              cy="120"
              r="7"
              fill="black dark:white"
              className={cn(
                status === "in-tune" ? "fill-green-500 dark:fill-green-400" : "fill-black dark:fill-white",
              )}
            />
            {/* Pointe de l'aiguille */}
            <circle
              cx="120"
              cy="30"
              r="5"
              fill="black dark:white"
              className={cn(
                status === "in-tune" ? "fill-green-500 dark:fill-green-400" : "fill-black dark:fill-white",
              )}
            />
          </g>

          {/* Point central */}
          <circle cx="120" cy="120" r="3" fill="black/30 dark:white/30" />

          {/* Indicateurs gauche/droite */}
          <div className="absolute inset-0 flex justify-between px-6 pointer-events-none">
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
              Grave
            </span>
            <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
              Aiguë
            </span>
          </div>
        </div>

        {/* Valeur cents en grand */}
        <div className="mt-8 text-center">
          <span className={cn(
            "text-4xl font-mono font-bold tracking-tight",
            status === "in-tune" ? "text-green-500 dark:text-green-400" : "text-black dark:text-white",
          )}>
            {tuningData ? (tuningData.deltaCents > 0 ? "+" : "") + tuningData.deltaCents.toFixed(1) : "--"}
          </span>
          <span className="ml-1 text-xs font-medium text-gray-500 dark:text-gray-400">¢</span>
          <p className={cn("text-xs font-medium mt-1", config.color.replace("text-", "text-"))}>
            {tuningData ? config.label : "En attente de mesure…"}
          </p>
        </div>
      </div>
    </div>
  );
}