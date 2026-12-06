import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { useActivePiano } from "@/hooks/useActivePiano";
import { useToast } from "@/hooks/use-toast";
import { Play, Pause, Mic, PianoIcon as PianoIconLucide, FastForward, Square as Stop } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuickCommandsProps {
  className?: string;
}

export function QuickCommands({ className }: QuickCommandsProps) {
  const { sendCommand } = useTuningData();
  const { activePiano } = useActivePiano();
  const { toast } = useToast();

  const handleStart = () => {
    sendCommand("tuning:start");
    toast({
      title: "Accordage démarré",
      description: "Le processus d'accordage a commencé",
    });
  };

  const handlePause = () => {
    sendCommand("tuning:pause");
    toast({
      title: "Accordage en pause",
    });
  };

  const handleResume = () => {
    sendCommand("tuning:resume");
    toast({
      title: "Accordage repris",
    });
  };

  const handleStop = () => {
    sendCommand("tuning:stop");
    toast({
      title: "Accordage arrêté",
      variant: "destructive",
    });
  };

  const handleNextNote = () => {
    sendCommand("tuning:next-note");
    toast({
      title: "Note suivante",
    });
  };

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">
          Commandes rapides
        </h3>
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
          {activePiano ? activePiano.name : "Aucun piano"}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <Button
          onClick={handleStart}
          variant="default"
          className="touch-target h-16 rounded-2xl"
        >
          <Play className="h-5 w-5 mr-2" /> Démarrer
        </Button>
        <Button
          onClick={handlePause}
          variant="outline"
          className="touch-target h-16 rounded-2xl"
        >
          <Pause className="h-5 w-5 mr-2" /> Pause
        </Button>
        <Button
          onClick={handleStop}
          variant="destructive"
          className="touch-target h-16 rounded-2xl"
        >
          <Stop className="h-5 w-5 mr-2" /> Arrêter
        </Button>
        <Button
          onClick={handleResume}
          variant="outline"
          className="touch-target h-16 rounded-2xl"
        >
          <FastForward className="h-5 w-5 mr-2" /> Reprendre
        </Button>
        <Button
          onClick={handleNextNote}
          variant="outline"
          className="touch-target h-16 rounded-2xl"
        >
          <FastForward className="h-5 w-5 mr-2" /> Suivant
        </Button>
        <Button
          onClick={() => {
            sendCommand("mic:toggle");
            toast({
              title: "Microphone",
              description: "Basculement du microphone",
            });
          }}
          variant="ghost"
          className="touch-target h-16 rounded-2xl"
        >
          <Mic className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}