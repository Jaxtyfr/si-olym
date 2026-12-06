import * as React from "react";
import { PianoList } from "@/components/piano/PianoList";
import { AddPianoModal } from "@/components/piano/AddPianoModal";
import { PianoSearch } from "@/components/piano/PianoSearch";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Piano() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const { toast } = useToast();

  const handlePianoAdded = () => {
    toast({
      title: "Piano ajouté",
      description: "Le nouveau piano a été enregistré",
    });
  };

  const handlePianoSelect = (piano: any) => {
    toast({
      title: "Piano sélectionné",
      description: `${piano.name} est maintenant le piano actif`,
    });
  };

  return (
    <div className="min-h-dvh bg-background safe-area-bottom">
      <div className="max-w-md mx-auto px-4 py-6">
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
            onClick={() => setModalOpen(true)}
            variant="default"
            className="h-10 rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" /> Ajouter
          </Button>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-black dark:text-white mb-4">
              Rechercher un piano
            </h3>
            <PianoSearch onSelect={handlePianoSelect} />
          </div>

          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-black dark:text-white mb-4">
              Mes pianos
            </h3>
            <PianoList onPianoSelect={handlePianoSelect} />
          </div>
        </div>

        <AddPianoModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          onPianoAdded={handlePianoAdded}
        />
      </div>
    </div>
  );
}