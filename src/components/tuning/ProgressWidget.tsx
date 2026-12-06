import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { useActivePiano } from "@/hooks/useActivePiano";
import { Progress } from "@/components/ui/progress";
import { Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProgressWidgetProps {
  className?: string;
}

export function ProgressWidget({ className }: ProgressWidgetProps) {
  const { tuningData } = useTuningData();
  const { activePiano } = useActivePiano();

  const progress = 45;
  const currentNote = tuningData ? tuningData.note.name : "--";
  const currentOctave = tuningData ? tuningData.note.octave : 0;
  const tunedNotes = 9;
  const remainingNotes = 11;
  const totalNotes = tunedNotes + remainingNotes;

  const recentMeasurements = [
    { note: "DO4", freq: "261.63", delta: "+0.5", time: "Il y a 2 min" },
    { note: "RE4", freq: "293.66", delta: "-0.2", time: "Il y a 5 min" },
    { note: "MI4", freq: "329.63", delta: "+0.1", time: "Il y a 8 min" },
  ];

  return (
    <div className={cn("glass-card", className)}>
      <div className="p-6 pb-4 border-b border-black/10 dark:border-white/10">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Progression de l'accordage
        </h3>
      </div>

      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Note actuelle
              </div>
              <div className="text-2xl font-bold text-black dark:text-white">
                {currentNote}{currentOctave}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-gray-500" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Progression</span>
              <span className="font-medium text-black dark:text-white">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2.5" />
          </div>

          <div className="grid grid-cols-1 gap-3 text-center">
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <div className="text-2xl font-bold text-black dark:text-white">{tunedNotes}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Accordées</div>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <div className="text-2xl font-bold text-black dark:text-white">{remainingNotes}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Restantes</div>
            </div>
            <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5">
              <div className="text-2xl font-bold text-black dark:text-white">{totalNotes}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Total</div>
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Historique récent
            </h4>
          </div>
          <div className="space-y-2">
            {recentMeasurements.map((m) => (
              <div key={m.note} className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-black/5 dark:bg-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <CheckCircle2 className="h-3 w-3 text-green-500 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-sm text-black dark:text-white">{m.note}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {m.freq} Hz • {m.delta}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-gray-400">{m.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}