import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { piService } from "@/lib/piService";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";

const FFT_SIZES = [4096, 8192, 16384, 32768, 65536];

export function DetectionSettings() {
  const pi = useSettingsStore((s) => s.pi);
  const connected = useConnectionStore((s) => s.status === "connected");
  const d = pi?.detection;
  const [conf, setConf] = React.useState(85);
  const [fft, setFft] = React.useState("16384");
  const [smooth, setSmooth] = React.useState(50);

  React.useEffect(() => {
    if (d) { setConf(Math.round(d.min_confidence)); setFft(String(d.fft_size)); setSmooth(Math.round(d.smoothing)); }
  }, [d]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { detection: patch }); };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Confiance minimale</Label>
          <span className="text-xs text-gray-400">{conf}%</span>
        </div>
        <Slider value={[conf]} onValueChange={(v) => setConf(v[0] as number)} onValueCommit={(v) => update({ min_confidence: v[0] })} min={50} max={100} step={1} disabled={!connected} />
      </div>

      <div className="space-y-2">
        <Label>Taille FFT</Label>
        <Select value={fft} onValueChange={(v) => { setFft(v); update({ fft_size: Number(v) }); }} disabled={!connected}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
          <SelectContent>
            {FFT_SIZES.map((s) => <SelectItem key={s} value={String(s)}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-[11px] text-gray-400">≈ {(44100 / Number(fft)).toFixed(1).replace(".", ",")} Hz/bin</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Lissage</Label>
          <span className="text-xs text-gray-400">{smooth}%</span>
        </div>
        <Slider value={[smooth]} onValueChange={(v) => setSmooth(v[0] as number)} onValueCommit={(v) => update({ smoothing: v[0] })} min={0} max={100} step={1} disabled={!connected} />
      </div>
    </div>
  );
}
