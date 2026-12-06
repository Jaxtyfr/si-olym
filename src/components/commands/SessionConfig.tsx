import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
      <h3 className="text-sm font-semibold text-black dark:text-white mb-6">Configuration de session</h3>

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
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch checked={stretchCorrection} onCheckedChange={setStretchCorrection} />
                <div>
                  <div className="text-sm text-black dark:text-white">Correction d'étalement</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Compense l'inharmonicité</div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Switch checked={inauralCorrection} onCheckedChange={setInauralCorrection} />
                <div>
                  <div className="text-sm text-black dark:text-white">Correction inharmonique</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Ajuste les partiels supérieurs</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}