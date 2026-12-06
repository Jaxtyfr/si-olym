import * as React from "react";
import { pianoService } from "@/lib/pianoService";
import type { Piano } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AddPianoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPianoAdded?: () => void;
  piano?: Piano | null;
}

export function AddPianoModal({ open, onOpenChange, onPianoAdded, piano }: AddPianoModalProps) {
  const [name, setName] = React.useState("");
  const [manufacturer, setManufacturer] = React.useState("");
  const [model, setModel] = React.useState("");
  const [type, setType] = React.useState<"vertical" | "grand">("vertical");
  const { toast } = useToast();

  React.useEffect(() => {
    if (!open) return;
    setName(piano?.name ?? "");
    setManufacturer(piano?.manufacturer ?? "");
    setModel(piano?.model ?? "");
    setType(piano?.type ?? "vertical");
  }, [open, piano]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (piano) {
        await pianoService.update(piano.id, { name: name.trim(), manufacturer: manufacturer.trim(), model: model.trim(), type });
        toast({ title: "Piano modifié", description: `${name} a été mis à jour.` });
      } else {
        await pianoService.create({ name: name.trim(), manufacturer: manufacturer.trim(), model: model.trim(), type, isActive: false });
        toast({ title: "Piano ajouté", description: `${name} a été enregistré.` });
      }
      onPianoAdded?.();
      onOpenChange(false);
    } catch {
      toast({ title: "Erreur", description: "Impossible d'enregistrer le piano.", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader>
          <DialogTitle>{piano ? "Modifier le piano" : "Ajouter un piano"}</DialogTitle>
          <DialogDescription>{piano ? "Mettez à jour les informations de ce piano." : "Enregistrez un nouveau piano dans l'application."}</DialogDescription>
        </DialogHeader>
        <form id="add-piano-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="piano-name">Nom du piano</Label><Input id="piano-name" placeholder="Ex: Salon de concert" value={name} onChange={(e) => setName(e.target.value)} required /></div>
          <div className="space-y-2"><Label htmlFor="piano-manufacturer">Fabricant</Label><Input id="piano-manufacturer" placeholder="Ex: Steinway & Sons" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} required /></div>
          <div className="space-y-2"><Label htmlFor="piano-model">Modèle</Label><Input id="piano-model" placeholder="Ex: Model D" value={model} onChange={(e) => setModel(e.target.value)} required /></div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select value={type} onValueChange={(value) => setType(value as "vertical" | "grand")}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="vertical">Piano droit</SelectItem><SelectItem value="grand">Piano à queue</SelectItem></SelectContent>
            </Select>
          </div>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
          <Button type="submit" form="add-piano-form">{piano ? "Enregistrer" : "Ajouter"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
