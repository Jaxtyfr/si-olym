import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function MotorSettings() {
  const [stepsPerRev, setStepsPerRev] = React.useState("200");
  const [maxSpeed, setMaxSpeed] = React.useState(1000);
  const [acceleration, setAcceleration] = React.useState(500);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Pas par révolution</Label>
        <Input
          type="number"
          value={stepsPerRev}
          onChange={(e) => setStepsPerRev(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Vitesse max</Label>
          <span className="text-xs text-gray-500">{maxSpeed} pas/s</span>
        </div>
        <Slider
          value={[maxSpeed]}
          onValueChange={(val) => setMaxSpeed(val[0] as number)}
          min={100}
          max={2000}
          step={100}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Accélération</Label>
          <span className="text-xs text-gray-500">{acceleration} pas/s²</span>
        </div>
        <Slider
          value={[acceleration]}
          onValueChange={(val) => setAcceleration(val[0] as number)}
          min={100}
          max={1000}
          step={50}
        />
      </div>
    </div>
  );
}