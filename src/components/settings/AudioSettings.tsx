import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function AudioSettings() {
  const [inputDevice, setInputDevice] = React.useState("Microphone intégré");
  const [sampleRate, setSampleRate] = React.useState("44100");
  const [bufferSize, setBufferSize] = React.useState(256);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Périphérique d'entrée</Label>
        <Select value={inputDevice} onValueChange={setInputDevice}>
          <SelectTrigger className="w-full h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Microphone intégré">Microphone intégré</SelectItem>
            <SelectItem value="Microphone USB">Microphone USB</SelectItem>
            <SelectItem value="Interface audio">Interface audio externe</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Taux d'échantillonnage</Label>
        <Select value={sampleRate} onValueChange={setSampleRate}>
          <SelectTrigger className="w-full h-10">
            <SelectValue />
          </SelectTrigger>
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
          <span className="text-xs text-gray-500">{bufferSize} échantillons</span>
        </div>
        <Slider
          value={[bufferSize]}
          onValueChange={(val) => setBufferSize(val[0] as number)}
          min={64}
          max={1024}
          step={64}
        />
      </div>
    </div>
  );
}