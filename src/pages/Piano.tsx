import * as React from "react";
import { PianoList } from "@/components/piano/PianoList";
import { AddPianoModal } from "@/components/piano/AddPianoModal";
import { PianoSearch } from "@/components/piano/PianoSearch";
import { GlassPanel } from "@/components/GlassPanel";
import { useToast } from "@/hooks/use-toast";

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
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black dark:text-white">Pianos</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Gérez vos pianos et sélectionnez celui à accorder
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-black dark:text-white">Rechercher un piano</h3>
            </div>
            <PianoSearch onSelect={handlePianoSelect} />
          </div>

          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-black dark:text-white">Mes pianos</h3>
            </div>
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