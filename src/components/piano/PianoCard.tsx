import * as React from "react";
import { useActivePiano } from "@/hooks/useActivePiano";
import type { Piano } from "@/lib/types";
import { pianoService } from "@/lib/pianoService";
import { useToast } from "@/hooks/use-toast";
import { MoreHorizontal, CheckCircle2, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface PianoCardProps {
  piano: Piano;
  onSelect?: (piano: Piano) => void;
  onEdit?: (piano: Piano) => void;
}

export function PianoCard({ piano, onSelect, onEdit }: PianoCardProps) {
  const { activePiano, setActivePiano, clearActivePiano } = useActivePiano();
  const { toast } = useToast();

  const handleSelect = async () => {
    await setActivePiano(piano.id);
    toast({
      title: "Piano sélectionné",
      description: `${piano.name} est maintenant le piano actif`,
    });
    if (onSelect) onSelect(piano);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Supprimer le piano "${piano.name}" ?`)) return;
    const success = await pianoService.delete(piano.id);
    if (success) {
      if (activePiano?.id === piano.id) clearActivePiano();
      toast({
        title: "Piano supprimé",
        description: `${piano.name} a été supprimé`,
      });
    }
  };

  const isActive = piano.isActive;

  return (
    <div className={cn("glass-card touch-target px-5 pt-6 pb-5", isActive ? "border-2 border-black/40 dark:border-white/40" : "")}>
      <div className="flex flex-col gap-[14px]">
        <div className="flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-[14px]">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-black/10 dark:bg-white/10 flex items-center justify-center">
              <PianoIcon className="h-5 w-5 text-black dark:text-white" />
            </div>
            <div className="min-w-0 flex flex-col gap-1">
              <h3 className="font-semibold text-black dark:text-white">{piano.name}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {piano.manufacturer} • {piano.model}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleSelect}>
                {isActive ? "Déjà sélectionné" : "Sélectionner"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit?.(piano)}>
                <Edit className="mr-2 h-4 w-4" /> Modifier
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex h-9 items-center justify-between text-xs">
          <span className="text-gray-500 dark:text-gray-400">Type</span>
          <Badge variant={isActive ? "default" : "secondary"}>
            {piano.type === "grand" ? "Queue" : "Droit"}
          </Badge>
        </div>

        <div className="flex h-9 items-center justify-between text-xs">
          <span className="text-gray-500 dark:text-gray-400">Dernier accordage</span>
          <span className="font-medium text-black dark:text-white">
            {piano.lastTuning || "Non accordé"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <Button
            onClick={handleSelect}
            variant={isActive ? "default" : "outline"}
            size="sm"
            className="h-12 flex-1 rounded-full"
          >
            {isActive ? <CheckCircle2 className="mr-2 h-3 w-3" /> : ""} Sélectionner
          </Button>
          <Button
            onClick={() => onEdit?.(piano)}
            variant="ghost"
            size="sm"
            className="h-12 w-12 shrink-0 rounded-full"
            aria-label={`Modifier ${piano.name}`}
          >
            <Edit className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function PianoIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4a2 2 0 100 4h16a2 2 0 100-4H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8v8a2 2 0 002 2h8a2 2 0 002-2V8z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
    </svg>
  );
}