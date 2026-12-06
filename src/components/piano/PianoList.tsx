import * as React from "react";
import { PianoCard } from "./PianoCard";
import { pianoService } from "@/lib/pianoService";
import type { Piano } from "@/lib/types";

interface PianoListProps {
  onPianoSelect?: (piano: Piano) => void;
  onPianoEdit?: (piano: Piano) => void;
}

export function PianoList({ onPianoSelect, onPianoEdit }: PianoListProps) {
  const [pianos, setPianos] = React.useState<Piano[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const refresh = () => {
      pianoService.getAll().then((data) => {
        setPianos(data);
        setLoading(false);
      });
    };
    refresh();
    window.addEventListener("piano-data-changed", refresh);
    return () => window.removeEventListener("piano-data-changed", refresh);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="h-8 w-32 animate-pulse rounded-full bg-muted" />
        <p className="mt-4 text-sm text-gray-500">Chargement des pianos...</p>
      </div>
    );
  }

  if (pianos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center mb-4">
          <PianoIcon className="h-6 w-6 text-gray-400" />
        </div>
        <h3 className="font-semibold text-black dark:text-white mb-2">Aucun piano</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
          Ajoutez votre premier piano pour commencer.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pianos.map((piano) => (
        <PianoCard key={piano.id} piano={piano} onSelect={onPianoSelect} onEdit={onPianoEdit} />
      ))}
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