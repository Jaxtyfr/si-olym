import * as React from "react";
import { useTuningData } from "@/hooks/useTuningData";
import { Wifi, Mic, BarChart, Cpu, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface SystemStatusProps {
  className?: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ElementType }> = {
  connected: { label: "Connecté", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20", icon: Wifi },
  disconnected: { label: "Déconnecté", color: "text-gray-400", bg: "bg-gray-100 dark:bg-gray-800", icon: Wifi },
  error: { label: "Erreur", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", icon: Wifi },
  good: { label: "Bonne", color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-900/20", icon: BarChart },
  medium: { label: "Moyenne", color: "text-orange-500", bg: "bg-orange-50 dark:bg-orange-900/20", icon: BarChart },
  poor: { label: "Faible", color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", icon: BarChart },
  idle: { label: "Inactif", color: "text-gray-400", bg: "bg-gray-100 dark:bg-gray-800", icon: Cpu },
  active: { label: "Actif", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20", icon: Cpu },
  measuring: { label: "Mesure", color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-900/20", icon: Activity },
};

interface StatusIndicatorProps {
  label: string;
  status: string;
}

function StatusIndicator({ label, status }: StatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig.disconnected;
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/5">
          <config.icon className="h-4 w-4" />
        </div>
        <div>
          <div className="text-xs font-medium text-black dark:text-white">{label}</div>
          <div className="text-[10px] text-gray-500 dark:text-gray-400">{config.label}</div>
        </div>
      </div>
      <div className={cn("px-2 py-1 rounded-full text-[10px] font-medium", config.bg, config.color)}>
        {config.label}
      </div>
    </div>
  );
}

export function SystemStatus({ className }: SystemStatusProps) {
  const { systemStatus } = useTuningData();

  return (
    <div className={cn("glass-card", className)}>
      <div className="p-6 pb-4 border-b border-black/10 dark:border-white/10">
        <h3 className="text-sm font-semibold text-black dark:text-white">État du système</h3>
      </div>

      <div className="p-6 space-y-2">
        {systemStatus ? (
          <>
            <StatusIndicator label="Microphone" status={systemStatus.microphone} />
            <StatusIndicator label="Qualité signal" status={systemStatus.signalQuality} />
            <StatusIndicator label="Communication RPi" status={systemStatus.rpiCommunication} />
            <StatusIndicator label="Moteur" status={systemStatus.motor} />
            <StatusIndicator label="Fréquence" status={systemStatus.frequencyMeasurement} />
          </>
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-gray-500 dark:text-gray-400">Chargement des états…</p>
          </div>
        )}
      </div>
    </div>
  );
}