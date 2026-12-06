import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function TuningSettings() {
  const [referenceFrequency, setReferenceFrequency] = React.useState("440");
  const [temperament, setTemperament] = React.useState("equal");
  const [stretch, setStretch] = React.useState("0");

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Fréquence de référence (La4)</Label>
        <Input
          type="number"
          value={referenceFrequency}
          onChange={(e) => setReferenceFrequency(e.target.value)}
          className="h-10"
        />
      </div>

      <div className="space-y-2">
        <Label>Tempérament</Label>
        <Select value={temperament} onValueChange={setTemperament}>
          <SelectTrigger className="w-full h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="equal">Tempérament égal</SelectItem>
            <SelectItem value="just">Intonation juste</SelectItem>
            <SelectItem value="meantone">Tempérament moyen</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Étalement (stretch)</Label>
          <span className="text-xs text-gray-500">{stretch} cents</span>
        </div>
        <Input
          type="number"
          value={stretch}
          onChange={(e) => setStretch(e.target.value)}
          className="h-10"
        />
      </div>
    </div>
  );
}