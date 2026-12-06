import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { cn } from "@/lib/utils";

interface HarmonicWidgetProps {
  className?: string;
}

export function HarmonicWidget({ className }: HarmonicWidgetProps) {
  const { tuningData } = useTuningData();

  const harmonics = React.useMemo(() => {
    if (!tuningData) return [];
    const base = tuningData.fundamentalMeasured;
    return [
      { number: 1, frequency: base, amplitude: 1.0, contribution: 40 },
      { number: 2, frequency: base * 2, amplitude: 0.6, contribution: 25 },
      { number: 3, frequency: base * 3, amplitude: 0.4, contribution: 15 },
      { number: 4, frequency: base * 4, amplitude: 0.3, contribution: 10 },
      { number: 5, frequency: base * 5, amplitude: 0.2, contribution: 7 },
      { number: 6, frequency: base * 6, amplitude: 0.15, contribution: 3 },
    ];
  }, [tuningData]);

  return (
    <div className={cn("glass-card", className)}>
      <div className="p-6 pb-4 border-b border-black/10 dark:border-white/10">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Analyse harmonique
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Partiels détectés dans le spectre
        </p>
      </div>

      <div className="p-6">
        {/* Graphique du spectre (barres) */}
        <div className="flex items-end justify-between h-36 gap-2 mb-6">
          {harmonics.map((h) => {
            const height = Math.max(12, (h.amplitude * 100));
            return (
              <div key={h.number} className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "w-full rounded-t-xl transition-all duration-500",
                    h.number === 1
                      ? "bg-gradient-to-t from-black via-gray-600 to-gray-400"
                      : "bg-gradient-to-t from-black via-gray-500 to-gray-300",
                    "dark:from-white dark:via-gray-400 dark:to-gray-200",
                  )}
                  style={{ height: `${height}%` }}
                />
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                  H{h.number}
                </span>
              </div>
            );
          })}
        </div>

        {/* Liste des partiels */}
        <div className="space-y-2">
          {harmonics.map((h) => (
            <div key={h.number} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <span className="w-5 text-xs font-mono text-gray-500 dark:text-gray-400">
                  H{h.number}
                </span>
                <span className="text-sm text-black dark:text-white">
                  {h.frequency.toFixed(1)} Hz
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {h.amplitude.toFixed(2)}
                </span>
                <div className="w-16 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      h.number === 1
                        ? "bg-black dark:bg-white"
                        : "bg-gray-400 dark:bg-gray-200",
                    )}
                    style={{ width: `${h.contribution}%` }}
                  />
                </div>
                <span className="w-10 text-xs text-right font-mono text-gray-500 dark:text-gray-400">
                  {h.contribution}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}