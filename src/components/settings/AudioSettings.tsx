import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { piService } from "@/lib/piService";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";

export function AudioSettings() {
  const pi = useSettingsStore((s) => s.pi);
  const connected = useConnectionStore((s) => s.status === "connected");
  const audio = pi?.audio;
  const [device, setDevice] = React.useState<string | null>(null);
  const [rate, setRate] = React.useState<string | null>(null);
  const [buffer, setBuffer] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (audio) { setDevice(audio.input_device); setRate(String(audio.sample_rate)); setBuffer(audio.buffer_size); }
    else { setDevice(null); setRate(null); setBuffer(null); }
  }, [audio]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { audio: patch }); };
  const dis = !connected || audio == null;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Périphérique d'entrée</Label>
        <Select value={device ?? undefined} onValueChange={(v) => { setDevice(v); update({ input_device: v }); }} disabled={dis}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue placeholder="—" /></SelectTrigger>
          <SelectContent>
            {(audio?.input_devices ?? ["Microphone intégré"]).map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        {!connected && <p className="text-[11px] text-gray-400">Modifications mises en file jusqu'à la reconnexion.</p>}
      </div>

      <div className="space-y-2">
        <Label>Taux d'échantillonnage</Label>
        <Select value={rate ?? undefined} onValueChange={(v) => { setRate(v); update({ sample_rate: Number(v) }); }} disabled={dis}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue placeholder="—" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="44100">44.1 kHz</SelectItem>
            <SelectItem value="48000">48 kHz</SelectItem>
            <SelectItem value="96000">96 kHz</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Taille du tampon</Label>
          <span className="text-xs text-gray-400">{buffer == null ? "—" : buffer + " échantillons"}</span>
        </div>
        <Slider
          value={[buffer ?? 256]}
          onValueChange={(v) => setBuffer(v[0] as number)}
          onValueCommit={(v) => update({ buffer_size: v[0] })}
          min={128} max={4096} step={128}
          disabled={dis}
        />
        <div className="flex gap-1.5 flex-wrap">
          {[128, 256, 512, 1024, 2048, 4096].map((s) => (
            <button key={s} disabled={dis} onClick={() => { setBuffer(s); update({ buffer_size: s }); }}
              className={"px-2.5 py-1 rounded-full text-[11px] border " + (buffer === s ? "bg-white/20 border-white/40" : "bg-white/5 border-white/10 text-gray-400") + (dis ? " opacity-50" : "")}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
