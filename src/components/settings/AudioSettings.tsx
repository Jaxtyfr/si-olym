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
  const [device, setDevice] = React.useState("");
  const [rate, setRate] = React.useState("44100");
  const [buffer, setBuffer] = React.useState(256);

  React.useEffect(() => {
    if (audio) { setDevice(audio.input_device); setRate(String(audio.sample_rate)); setBuffer(audio.buffer_size); }
  }, [audio]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { audio: patch }); };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Périphérique d'entrée</Label>
        <Select value={device} onValueChange={(v) => { setDevice(v); update({ input_device: v }); }} disabled={!connected}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
          <SelectContent>
            {(audio?.input_devices ?? ["Microphone intégré"]).map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
        {!connected && <p className="text-[11px] text-gray-400">Modifications mises en file jusqu'à la reconnexion.</p>}
      </div>

      <div className="space-y-2">
        <Label>Taux d'échantillonnage</Label>
        <Select value={rate} onValueChange={(v) => { setRate(v); update({ sample_rate: Number(v) }); }} disabled={!connected}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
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
          <span className="text-xs text-gray-400">{buffer} échantillons</span>
        </div>
        <Slider
          value={[buffer]}
          onValueChange={(v) => setBuffer(v[0] as number)}
          onValueCommit={(v) => update({ buffer_size: v[0] })}
          min={128} max={4096} step={0}
        />
        <div className="flex gap-1.5 flex-wrap">
          {[128, 256, 512, 1024, 2048, 4096].map((s) => (
            <button key={s} onClick={() => { setBuffer(s); update({ buffer_size: s }); }}
              className={"px-2.5 py-1 rounded-full text-[11px] border " + (buffer === s ? "bg-white/20 border-white/40" : "bg-white/5 border-white/10 text-gray-400")}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
