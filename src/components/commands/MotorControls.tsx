import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, StopCircle, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

interface MotorControlsProps {
  className?: string;
}

export function MotorControls({ className }: MotorControlsProps) {
  const { motorState, sendCommand, isMock } = useTuningData();
  const { toast } = useToast();
  const [manualMode, setManualMode] = React.useState(true);

  const handleCW = () => {
    if (!window.confirm("Confirmer la rotation horaire du moteur ? Gardez les mains éloignées du mécanisme.")) return;
    sendCommand("motor:cw");
    toast({
      title: "Moteur",
      description: "Rotation horaire",
    });
  };

  const handleCCW = () => {
    if (!window.confirm("Confirmer la rotation anti-horaire du moteur ? Gardez les mains éloignées du mécanisme.")) return;
    sendCommand("motor:ccw");
    toast({
      title: "Moteur",
      description: "Rotation anti-horaire",
    });
  };

  const handleStop = () => {
    sendCommand("motor:stop");
    toast({
      title: "Moteur",
      description: "Arrêt immédiat",
      variant: "destructive",
    });
  };

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-black dark:text-white mb-3 tracking-tight">
          Pilotage moteur
        </h3>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch className="glass-switch" checked={manualMode} onCheckedChange={setManualMode} />
            <span className="text-sm text-black dark:text-white">
              {manualMode ? "Mode manuel" : "Mode automatique"}
            </span>
          </div>
          <span className={cn(
            "text-xs font-medium px-2.5 py-1 rounded-full",
            motorState?.isMoving ? "bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400" : "bg-gray-100 dark:bg-gray-800 text-gray-500",
          )}>
            {motorState?.isMoving ? "En mouvement" : "Arrêté"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <Button
        onClick={handleCCW}
        variant="outline"
        disabled={!manualMode || isMock}
        className="touch-target h-14 rounded-2xl"
      >
          <ArrowLeft className="h-4 w-4 mr-2" /> Anti-horaire
        </Button>
        <Button
          onClick={handleStop}
          variant="destructive"
          className="touch-target h-14 rounded-2xl"
        >
          <StopCircle className="h-4 w-4 mr-2" /> Arrêt
        </Button>
        <Button
          onClick={handleCW}
          variant="outline"
          disabled={!manualMode || isMock}
          className="touch-target h-14 rounded-2xl"
        >
          Horaire <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>

      {isMock && <p className="mt-3 text-xs text-gray-500">Mode démonstration : moteur simulé, rotation désactivée.</p>}
      <div className="mt-6 space-y-3">
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-sm text-gray-500 dark:text-gray-400">Position</span>
          <span className="text-sm font-mono text-black dark:text-white">
            {motorState?.position ?? 0} pas
          </span>
        </div>
        <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5">
          <span className="text-sm text-gray-500 dark:text-gray-400">Direction</span>
          <span className="text-sm font-medium text-black dark:text-white">
            {motorState?.direction === "cw" ? "Horaire" : motorState?.direction === "ccw" ? "Anti-horaire" : "Arrêté"}
          </span>
        </div>
      </div>
    </div>
  );
}