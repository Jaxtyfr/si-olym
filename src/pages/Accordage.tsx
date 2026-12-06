import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { FrequencyWidget } from "@/components/tuning/FrequencyWidget";
import { NeedleIndicator } from "@/components/tuning/NeedleIndicator";
import { NoteWidget } from "@/components/tuning/NoteWidget";
import { HarmonicWidget } from "@/components/tuning/HarmonicWidget";
import { SystemStatus } from "@/components/tuning/SystemStatus";
import { ProgressWidget } from "@/components/tuning/ProgressWidget";
import { QuickCommands } from "@/components/tuning/QuickCommands";
import { useToast } from "@/hooks/use-toast";

export default function Accordage() {
  const { systemStatus, isMock } = useTuningData();
  const { toast } = useToast();

  React.useEffect(() => {
    if (isMock) {
      toast({
        title: "Mode simulation",
        description: "Les données sont simulées. Connectez un Raspberry Pi pour les données réelles.",
      });
    }
  }, [isMock, toast]);

  return (
    <div className="min-h-dvh bg-background safe-area-bottom pb-28">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6">
        {/* Header avec statut de connexion */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black dark:text-white tracking-tight">
              Accordage
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Suivi en temps réel de l'accordage de piano
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10" aria-label={isMock ? "Données de démonstration" : systemStatus?.rpiCommunication === "connected" ? "Raspberry Pi connecté" : "Raspberry Pi déconnecté"}>
            <div className="w-2 h-2 rounded-full bg-gray-500" />
            <span className="text-xs font-medium text-black dark:text-white">
              {isMock ? "Démo · données simulées" : systemStatus?.rpiCommunication === "connected" ? "RPi connecté" : "RPi déconnecté"}
            </span>
          </div>
        </div>

        <div className="space-y-4">
          {/* Widget 1: Fréquence mesurée */}
          <FrequencyWidget className="stagger-1 fade-in-up" />

          {/* Widget 2: Indicateur d'accordage + Note côte à côte sur desktop, empilés sur mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <NeedleIndicator className="stagger-2 fade-in-up" />
            <NoteWidget className="stagger-3 fade-in-up" />
          </div>

          {/* Widget 3: Analyse harmonique */}
          <HarmonicWidget className="stagger-4 fade-in-up" />

          {/* Widget 4: État du système + Progression */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <SystemStatus className="stagger-5 fade-in-up" />
            <ProgressWidget className="stagger-6 fade-in-up" />
          </div>

          {/* Widget 5: Commandes rapides */}
          <QuickCommands className="stagger-7 fade-in-up" />
        </div>
      </div>
    </div>
  );
}