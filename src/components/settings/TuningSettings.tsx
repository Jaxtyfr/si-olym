import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus } from "lucide-react";
import { piService } from "@/lib/piService";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { formatLocal } from "@/lib/format";

export function TuningSettings() {
  const pi = useSettingsStore((s) => s.pi);
  const connected = useConnectionStore((s) => s.status === "connected");
  const t = pi?.tuning;
  const [a4, setA4] = React.useState(440);
  const [temperament, setTemperament] = React.useState("Tempérament égal");
  const [stretch, setStretch] = React.useState(0);

  React.useEffect(() => {
    if (t) { setA4(t.a4_hz); setTemperament(t.temperament); setStretch(t.stretch_cents); }
  }, [t]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { tuning: patch }); };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Fréquence de référence (La4)</Label>
        <div className="flex items-center rounded-full bg-black/40 border border-white/15 overflow-hidden w-fit">
          <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.max(415, +(a4 - 0.1).toFixed(1)); setA4(v); update({ a4_hz: v }); }} aria-label="Moins"><Minus className="h-4 w-4" /></button>
          <span className="w-20 text-center font-mono tabular-nums">{formatLocal(a4, 1)}</span>
          <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.min(466, +(a4 + 0.1).toFixed(1)); setA4(v); update({ a4_hz: v }); }} aria-label="Plus"><Plus className="h-4 w-4" /></button>
        </div>
        <p className="text-[11px] text-gray-400">Valeur par défaut : surchargée par le choix d'accordage de la session.</p>
      </div>

      <div className="space-y-2">
        <Label>Tempérament</Label>
        <Select value={temperament} onValueChange={(v) => { setTemperament(v); update({ temperament: v }); }} disabled={!connected}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(t?.temperaments ?? ["Tempérament égal"]).map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Étalement (stretch)</Label>
          <span className="text-xs text-gray-400">{formatLocal(stretch, 1)} cents</span>
        </div>
        <div className="flex items-center rounded-full bg-black/40 border border-white/15 overflow-hidden w-fit">
          <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.max(-10, +(stretch - 0.5).toFixed(1)); setStretch(v); update({ stretch_cents: v }); }} aria-label="Moins"><Minus className="h-4 w-4" /></button>
          <span className="w-20 text-center font-mono tabular-nums">{formatLocal(stretch, 1)}</span>
          <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.min(50, +(stretch + 0.5).toFixed(1)); setStretch(v); update({ stretch_cents: v }); }} aria-label="Plus"><Plus className="h-4 w-4" /></button>
        </div>
        <p className="text-[11px] text-gray-400">Plage −10 à +50 ct, pas 0,5.</p>
      </div>
    </div>
  );
}
