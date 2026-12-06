import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface SessionConfigProps {
  className?: string;
}

export function SessionConfig({ className }: SessionConfigProps) {
  const [firstNote, setFirstNote] = React.useState("LA4");
  const [lastNote, setLastNote] = React.useState("DO7");
  const [scope, setScope] = React.useState("full");
  const [direction, setDirection] = React.useState("asc");
  const [stretchCorrection, setStretchCorrection] = React.useState(true);
  const [inauralCorrection, setInauralCorrection] = React.useState(false);

  return (
    <div className={cn("glass-card p-6", className)}>
      <h3 className="text-sm font-semibold text-black dark:text-white mb-6 tracking-tight">
        Configuration de session
      </h3>

      <div className="space-y-6">
        <div className="space-y-2">
          <Label>Première note</Label>
          <Input value={firstNote} onChange={(e) => setFirstNote(e.target.value)} placeholder="Ex: LA4" />
        </div>

        <div className="space-y-2">
          <Label>Dernière note</Label>
          <Input value={lastNote} onChange={(e) => setLastNote(e.target.value)} placeholder="Ex: DO7" />
        </div>

        <div className="space-y-2">
          <Label>Portée</Label>
          <ToggleGroup
            type="single"
            value={scope}
            onValueChange={setScope}
            className="w-full"
          >
            <ToggleGroupItem value="full">Complet</ToggleGroupItem>
            <ToggleGroupItem value="partial">Partiel</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-2">
          <Label>Sens d'accordage</Label>
          <ToggleGroup
            type="single"
            value={direction}
            onValueChange={setDirection}
            className="w-full"
          >
            <ToggleGroupItem value="asc">Grave → Aiguë</ToggleGroupItem>
            <ToggleGroupItem value="desc">Aiguë → Grave</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <div className="space-y-2">
          <Label>Corrections</Label>
          <div className="space-y-5">
            <label className="app-switch-line">
              <Switch className="glass-switch" checked={stretchCorrection} onCheckedChange={setStretchCorrection} aria-label="Correction d'étalement" />
              <span className="app-switch-copy">
                <span className="text-sm text-black dark:text-white">Correction d'étalement</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Compense l'inharmonicité</span>
              </span>
            </label>
            <label className="app-switch-line">
              <Switch className="glass-switch" checked={inauralCorrection} onCheckedChange={setInauralCorrection} aria-label="Correction inharmonique" />
              <span className="app-switch-copy">
                <span className="text-sm text-black dark:text-white">Correction inharmonique</span>
                <span className="text-xs text-gray-500 dark:text-gray-400">Ajuste les partiels supérieurs</span>
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}