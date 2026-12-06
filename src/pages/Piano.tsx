import * as React from "react";
import type { Piano as PianoRecord } from "@/lib/types";
import { useActivePiano } from "@/hooks/useActivePiano";
import { PianoList } from "@/components/piano/PianoList";
import { AddPianoModal } from "@/components/piano/AddPianoModal";
import { PianoSearch } from "@/components/piano/PianoSearch";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Piano() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingPiano, setEditingPiano] = React.useState<PianoRecord | null>(null);
  const { activePiano, setActivePiano } = useActivePiano();
  const { toast } = useToast();

  const handlePianoAdded = async () => {
    if (activePiano) await setActivePiano(activePiano.id);
    toast({
      title: editingPiano ? "Piano modifié" : "Piano ajouté",
      description: editingPiano ? "Les informations ont été mises à jour." : "Le nouveau piano a été enregistré.",
    });
  };

  const handlePianoSelect = async (piano: { id: string; name: string }) => {
    await setActivePiano(piano.id);
    toast({
      title: "Piano sélectionné",
      description: `${piano.name} est maintenant le piano actif`,
    });
  };

  return (
    <div className="min-h-dvh bg-background" style={{ paddingBottom: "calc(140px + env(safe-area-inset-bottom))" }}>
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black dark:text-white tracking-tight">
              Pianos
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Gérez vos pianos et sélectionnez celui à accorder
            </p>
          </div>
          <Button
            onClick={() => { setEditingPiano(null); setModalOpen(true); }}
            variant="default"
            className="h-10 rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" /> Ajouter
          </Button>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-black dark:text-white mb-5">
              Rechercher un piano
            </h3>
            <PianoSearch onSelect={handlePianoSelect} />
          </div>

          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-black dark:text-white mb-5">
              Mes pianos
            </h3>
            <PianoList onPianoSelect={handlePianoSelect} onPianoEdit={(piano) => { setEditingPiano(piano); setModalOpen(true); }} />
          </div>
        </div>

        <AddPianoModal
          open={modalOpen}
          onOpenChange={(open) => { setModalOpen(open); if (!open) setEditingPiano(null); }}
          onPianoAdded={handlePianoAdded}
          piano={editingPiano}
        />
      </div>
    </div>
  );
}