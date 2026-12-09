import * as React from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Minus, Plus } from "lucide-react";
import { piService } from "@/lib/piService";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";

export function MotorSettings() {
  const pi = useSettingsStore((s) => s.pi);
  const connected = useConnectionStore((s) => s.status === "connected");
  const m = pi?.motor;
  const [spr, setSpr] = React.useState(200);
  const [micro, setMicro] = React.useState(16);
  const [invert, setInvert] = React.useState(false);
  const [spc, setSpc] = React.useState(3.2);
  const [maxCorr, setMaxCorr] = React.useState(40);
  const [speed, setSpeed] = React.useState(1000);
  const [accel, setAccel] = React.useState(500);

  React.useEffect(() => {
    if (m) { setSpr(m.steps_per_revolution); setMicro(m.microsteps); setInvert(m.invert_direction); setSpc(m.steps_per_cent); setMaxCorr(m.max_correction_cents); setSpeed(m.max_speed); setAccel(m.acceleration); }
  }, [m]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { motor: patch }); };

  const Stepper = ({ value, set, min, max, step, unit }: { value: number; set: (v: number) => void; min: number; max: number; step: number; unit?: string }) => (
    <div className="flex items-center rounded-full bg-black/40 border border-white/15 overflow-hidden w-fit">
      <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.max(min, +(value - step).toFixed(1)); set(v); }} aria-label="Moins"><Minus className="h-4 w-4" /></button>
      <span className="w-20 text-center font-mono tabular-nums">{value}</span>
      <button className="w-12 h-12 flex items-center justify-center" onClick={() => { const v = Math.min(max, +(value + step).toFixed(1)); set(v); }} aria-label="Plus"><Plus className="h-4 w-4" /></button>
      {unit && <span className="pr-4 text-xs text-gray-400">{unit}</span>}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Pas par révolution</Label>
        <div className="flex gap-1.5">
          {[200, 400].map((v) => (
            <button key={v} onClick={() => { setSpr(v); update({ steps_per_revolution: v }); }}
              className={"px-4 py-2 rounded-full text-sm border " + (spr === v ? "bg-white/20 border-white/40" : "bg-white/5 border-white/10 text-gray-400")}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Micropas</Label>
        <div className="flex gap-1.5">
          {[1, 2, 4, 8, 16].map((v) => (
            <button key={v} onClick={() => { setMicro(v); update({ microsteps: v }); }}
              className={"px-3.5 py-2 rounded-full text-sm border " + (micro === v ? "bg-white/20 border-white/40" : "bg-white/5 border-white/10 text-gray-400")}>
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm">Inverser le sens de rotation</p>
        </div>
        <button role="switch" aria-checked={invert}
          onClick={() => { setInvert(!invert); update({ invert_direction: !invert }); }}
          className={"relative w-14 h-8 rounded-full transition-colors " + (invert ? "bg-green-500" : "bg-gray-700")}>
          <span className={"absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform " + (invert && "translate-x-6")} />
        </button>
      </div>

      <div className="space-y-2">
        <Label>Pas par cent (calibration)</Label>
        <Stepper value={spc} set={(v) => { setSpc(v); update({ steps_per_cent: v }); }} min={0.1} max={20} step={0.1} />
        <p className="text-[11px] text-gray-400">Fournie et ajustée par le Pi.</p>
      </div>

      <div className="space-y-2">
        <Label>Limite de correction par corde (cents)</Label>
        <Stepper value={maxCorr} set={(v) => { setMaxCorr(v); update({ max_correction_cents: v }); }} min={5} max={100} step={1} unit="ct" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Vitesse max</Label>
          <span className="text-xs text-gray-400">{speed} pas/s</span>
        </div>
        <Slider value={[speed]} onValueChange={(v) => setSpeed(v[0] as number)} onValueCommit={(v) => update({ max_speed: v[0] })} min={100} max={2000} step={50} disabled={!connected} />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Accélération</Label>
          <span className="text-xs text-gray-400">{accel} pas/s²</span>
        </div>
        <Slider value={[accel]} onValueChange={(v) => setAccel(v[0] as number)} onValueCommit={(v) => update({ acceleration: v[0] })} min={50} max={1000} step={25} disabled={!connected} />
      </div>
    </div>
  );
}
