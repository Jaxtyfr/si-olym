import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { piService } from "@/lib/piService";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";
import { formatMono } from "@/lib/format";

const FFT_SIZES = [4096, 8192, 16384, 32768, 65536];

// Chaque curseur est relié à une variable du code Python (DSP côté Pi).
// La valeur part à « — » tant que le Pi n'a pas envoyé settings.state.
export function DetectionSettings() {
  const pi = useSettingsStore((s) => s.pi);
  const connected = useConnectionStore((s) => s.status === "connected");
  const d = pi?.detection;
  const [conf, setConf] = React.useState<number | null>(null);
  const [fft, setFft] = React.useState<string | null>(null);
  const [smooth, setSmooth] = React.useState<number | null>(null);
  const [fs, setFs] = React.useState<number | null>(null);
  const [fmin, setFmin] = React.useState<number | null>(null);
  const [fmax, setFmax] = React.useState<number | null>(null);
  const [fc, setFc] = React.useState<number | null>(null);
  const [U, setU] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (d) {
      setConf(Math.round(d.min_confidence));
      setFft(String(d.fft_size));
      setSmooth(Math.round(d.smoothing));
      setFs(d.fs ?? 44100);
      setFmin(d.fmin ?? 20);
      setFmax(d.fmax ?? 5000);
      setFc(d.f_c ?? 8000);
      setU(d.U ?? 1);
    } else {
      setConf(null); setFft(null); setSmooth(null); setFs(null); setFmin(null); setFmax(null); setFc(null); setU(null);
    }
  }, [d]);

  const update = (patch: Record<string, unknown>) => { piService.send("settings.update", { detection: patch }); };

  const dis = !connected || d == null;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Confiance minimale</Label>
          <span className="text-xs text-gray-400">{conf == null ? "—" : conf + "%"}</span>
        </div>
        <Slider value={[conf ?? 85]} onValueChange={(v) => setConf(v[0] as number)} onValueCommit={(v) => update({ min_confidence: v[0] })} min={50} max={100} step={1} disabled={dis} />
      </div>

      <div className="space-y-2">
        <Label>Taille FFT</Label>
        <Select value={fft ?? undefined} onValueChange={(v) => { setFft(v); update({ fft_size: Number(v) }); }} disabled={dis}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue placeholder="—" /></SelectTrigger>
          <SelectContent>
            {FFT_SIZES.map((s) => <SelectItem key={s} value={String(s)}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <p className="text-[11px] text-gray-400">{fs == null ? "— Hz/bin" : "≈ " + formatMono(fs / Number(fft ?? 16384), 1).replace(".", ",") + " Hz/bin"}</p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Lissage</Label>
          <span className="text-xs text-gray-400">{smooth == null ? "—" : smooth + "%"}</span>
        </div>
        <Slider value={[smooth ?? 50]} onValueChange={(v) => setSmooth(v[0] as number)} onValueCommit={(v) => update({ smoothing: v[0] })} min={0} max={100} step={1} disabled={dis} />
      </div>

      <div className="border-t border-white/10 pt-4">
        <p className="text-[11px] uppercase tracking-widest text-gray-400 mb-3">Paramètres avancés (code Python)</p>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Échantillonnage (fs)</Label>
            <span className="text-xs text-gray-400">{fs == null ? "—" : formatMono(fs, 0) + " Hz"}</span>
          </div>
          <Select value={fs == null ? undefined : String(fs)} onValueChange={(v) => { setFs(Number(v)); update({ fs: Number(v) }); }} disabled={dis}>
            <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue placeholder="—" /></SelectTrigger>
            <SelectContent>
              {[16000, 22050, 44100, 48000, 96000].map((s) => <SelectItem key={s} value={String(s)}>{s} Hz</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 mt-4">
          <div className="flex items-center justify-between">
            <Label>Recherche YIN (fmin–fmax)</Label>
            <span className="text-xs text-gray-400 font-mono">
              {fmin == null || fmax == null ? "—" : formatMono(fmin, 0) + "–" + formatMono(fmax, 0) + " Hz"}
            </span>
          </div>
          <div className="flex gap-3 items-center">
            <Slider value={[fmin ?? 20]} onValueChange={(v) => setFmin(v[0] as number)} onValueCommit={(v) => update({ fmin: v[0], YIN_FMIN: v[0] })} min={15} max={200} step={1} disabled={dis} className="flex-1" />
            <Slider value={[fmax ?? 5000]} onValueChange={(v) => setFmax(v[0] as number)} onValueCommit={(v) => update({ fmax: v[0], YIN_FMAX: v[0] })} min={1000} max={12000} step={50} disabled={dis} className="flex-1" />
          </div>
          <p className="text-[11px] text-gray-400">Met aussi à jour YIN_FMIN / YIN_FMAX.</p>
        </div>

        <div className="space-y-2 mt-4">
          <div className="flex items-center justify-between">
            <Label>Coupure passe-bas (f_c)</Label>
            <span className="text-xs text-gray-400">{fc == null ? "—" : formatMono(fc, 0) + " Hz"}</span>
          </div>
          <Slider value={[fc ?? 8000]} onValueChange={(v) => setFc(v[0] as number)} onValueCommit={(v) => update({ f_c: v[0] })} min={2000} max={20000} step={100} disabled={dis} />
        </div>

        <div className="space-y-2 mt-4">
          <div className="flex items-center justify-between">
            <Label>Suréchantillonnage (U)</Label>
            <span className="text-xs text-gray-400">{U == null ? "—" : "×" + U}</span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 4, 8].map((v) => (
              <button key={v} disabled={dis}
                onClick={() => { setU(v); update({ U: v }); }}
                className={"px-3.5 py-2 rounded-full text-sm border " + (U === v ? "bg-white/20 border-white/40" : "bg-white/5 border-white/10 text-gray-400") + (dis ? " opacity-50" : "")}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
