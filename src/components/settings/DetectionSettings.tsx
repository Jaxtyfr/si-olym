import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function DetectionSettings() {
  const [minConfidence, setMinConfidence] = React.useState(0.85);
  const [fftSize, setFftSize] = React.useState("4096");
  const [smoothing, setSmoothing] = React.useState(0.5);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Confiance minimale</Label>
          <span className="text-xs text-gray-500">{(minConfidence * 100).toFixed(0)}%</span>
        </div>
        <Slider
          value={[minConfidence]}
          onValueChange={(val) => setMinConfidence(val[0] as number)}
          min={0.5}
          max={1}
          step={0.05}
        />
      </div>

      <div className="space-y-2">
        <Label>Taille FFT</Label>
        <Input
          type="number"
          value={fftSize}
          onChange={(e) => setFftSize(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Lissage</Label>
          <span className="text-xs text-gray-500">{(smoothing * 100).toFixed(0)}%</span>
        </div>
        <Slider
          value={[smoothing]}
          onValueChange={(val) => setSmoothing(val[0] as number)}
          min={0}
          max={1}
          step={0.1}
        />
      </div>
    </div>
  );
}