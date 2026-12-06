import * as React from "react";
import { pianoService } from "@/lib/pianoService";
import { useToast } from "@/hooks/use-toast";
import { useActivePiano } from "@/hooks/useActivePiano";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddPianoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPianoAdded?: () => void;
}

export function AddPianoModal({ open, onOpenChange, onPianoAdded }: AddPianoModalProps) {
  const [name, setName] = React.useState("");
  const [manufacturer, setManufacturer] = React.useState("");
  const [model, setModel] = React.useState("");
  const [type, setType] = React.useState<"vertical" | "grand">("vertical");
  const { toast } = useToast();
  const { setActivePiano } = useActivePiano();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !manufacturer || !model) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs",
        variant: "destructive",
      });
      return;
    }

    try {
      const piano = await pianoService.create({
        name,
        manufacturer,
        model,
        type,
        isActive: false,
      });
      toast({
        title: "Piano ajouté",
        description: `${piano.name} a été créé avec succès`,
      });
      onPianoAdded?.();
      onOpenChange(false);
      // Reset form
      setName("");
      setManufacturer("");
      setModel("");
      setType("vertical");
    } catch {
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le piano",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 w-9 rounded-full p-0">
          <Plus className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter un piano</DialogTitle>
          <DialogDescription>
            Enregistrez un nouveau piano dans l'application.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Nom du piano</Label>
            <Input
              placeholder="Ex: Salon de concert"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Fabricant</Label>
            <Input
              placeholder="Ex: Steinway & Sons"
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Modèle</Label>
            <Input
              placeholder="Ex: Model D"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(val) => setType(val as "vertical" | "grand")}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vertical">Piano droit</SelectItem>
                <SelectItem value="grand">Piano à queue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </form>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" form="add-piano-form">
            Ajouter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}