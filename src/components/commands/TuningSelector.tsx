import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TuningSelectorProps {
  className?: string;
}

export function TuningSelector({ className }: TuningSelectorProps) {
  const [tuningType, setTuningType] = React.useState<"standard" | "custom" | "historical">("standard");
  const [customFrequency, setCustomFrequency] = React.useState("440");
  const { toast } = useToast();

  const handleApply = () => {
    if (tuningType === "custom") {
      const freq = parseFloat(customFrequency);
      if (isNaN(freq) || freq < 20 || freq > 20000) {
        toast({
          title: "Fréquence invalide",
          description: "Veuillez entrer une fréquence entre 20 et 20000 Hz",
          variant: "destructive",
        });
        return;
      }
    }
    toast({
      title: "Accordage appliqué",
      description: `Tempérament ${tuningType === "standard" ? "standard (440 Hz)" : tuningType === "custom" ? `personnalisé (${customFrequency} Hz)` : "historique"}`,
    });
  };

  return (
    <div className={cn("glass-card p-6", className)}>
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-black dark:text-white mb-3 tracking-tight">
          Choix d'accordage
        </h3>
        <div className="space-y-3">
          <div className="tuning-option hover:bg-black/5 dark:hover:bg-white/5">
            <div className="tuning-option-top">
              <input
                type="radio"
                checked={tuningType === "standard"}
                onChange={() => setTuningType("standard")}
                className="tuning-radio"
                aria-label="Standard (440 Hz)"
              />
              <div className="tuning-option-copy">
                <div className="text-sm font-medium text-black dark:text-white">Standard (440 Hz)</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Tempérament égal classique</div>
              </div>
            </div>
          </div>

          <div className="tuning-option hover:bg-black/5 dark:hover:bg-white/5">
            <div className="tuning-option-top">
              <input
                type="radio"
                checked={tuningType === "custom"}
                onChange={() => setTuningType("custom")}
                className="tuning-radio"
                aria-label="Personnalisé"
              />
              <div className="tuning-option-copy">
                <div className="text-sm font-medium text-black dark:text-white">Personnalisé</div>
                <div className="tuning-option-description text-xs text-gray-500 dark:text-gray-400">Fréquence de La4 personnalisée</div>
              </div>
            </div>
            <div className="tuning-frequency-row">
              <Input
                type="number"
                placeholder="440"
                value={customFrequency}
                onChange={(e) => setCustomFrequency(e.target.value)}
                className="tuning-frequency-input h-12 w-[100px] rounded-full text-center text-base"
                aria-label="Fréquence La4 personnalisée en hertz"
              />
              <span className="text-xs text-gray-500">Hz</span>
            </div>
          </div>

          <div className="tuning-option hover:bg-black/5 dark:hover:bg-white/5">
            <div className="tuning-option-top">
              <input
                type="radio"
                checked={tuningType === "historical"}
                onChange={() => setTuningType("historical")}
                className="tuning-radio"
                aria-label="Historique"
              />
              <div className="tuning-option-copy">
                <div className="text-sm font-medium text-black dark:text-white">Historique</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Derniers accordages utilisés</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-black/10 dark:border-white/10">
        <Button onClick={handleApply} className="w-full h-11 rounded-xl">
          Appliquer l'accordage
        </Button>
      </div>
    </div>
  );
}
