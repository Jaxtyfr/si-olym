import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { useActivePiano } from "@/hooks/useActivePiano";
import { useToast } from "@/hooks/use-toast";
import { Play, PianoIcon as PianoIconLucide, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LaunchButtonProps {
  className?: string;
}

export function LaunchButton({ className }: LaunchButtonProps) {
  const { sendCommand } = useTuningData();
  const { activePiano } = useActivePiano();
  const { toast } = useToast();
  const [isLaunching, setIsLaunching] = React.useState(false);

  const handleLaunch = async () => {
    if (!activePiano) {
      toast({
        title: "Aucun piano sélectionné",
        description: "Veuillez sélectionner un piano avant de lancer l'accordage",
        variant: "destructive",
      });
      return;
    }

    const confirmed = window.confirm(`Démarrer une session pour ${activePiano.name} avec les paramètres affichés ?`);
    if (!confirmed) return;

    setIsLaunching(true);
    sendCommand("tuning:launch-session", {
      pianoId: activePiano.id,
      timestamp: Date.now(),
    });

    setTimeout(() => {
      setIsLaunching(false);
      toast({
        title: "Accordage lancé",
        description: `Session démarrée pour ${activePiano.name}`,
      });
    }, 1500);
  };

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="space-y-4">
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <PianoIconLucide className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">Piano cible</span>
          </div>
          <span className="text-sm font-medium text-black dark:text-white">
            {activePiano ? activePiano.name : "Aucun"}
          </span>
        </div>

        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-4 w-4 text-gray-500" />
            <span className="text-sm text-gray-500 dark:text-gray-400">Tempérament</span>
          </div>
          <span className="text-sm font-medium text-black dark:text-white">Standard (440 Hz)</span>
        </div>

        <Button
          onClick={handleLaunch}
          disabled={!activePiano || isLaunching}
          className={cn("w-full touch-target h-14 rounded-2xl", isLaunching ? "opacity-80" : "")}
        >
          {isLaunching ? (
            <>
              <Play className="h-4 w-4 mr-2 animate-spin" /> Lancement…
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" /> Lancer l'accordage
            </>
          )}
        </Button>

        {!activePiano && (
          <p className="text-xs text-center text-gray-400">
            Sélectionnez un piano depuis la page Piano pour activer ce bouton.
          </p>
        )}
      </div>
    </div>
  );
}