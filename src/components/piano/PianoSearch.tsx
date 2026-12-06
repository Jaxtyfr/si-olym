import * as React from "react";
import { pianoService } from "@/lib/pianoService";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface PianoSearchProps {
  onSelect: (piano: any) => void;
}

export function PianoSearch({ onSelect }: PianoSearchProps) {
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<any[]>([]);
  const [searching, setSearching] = React.useState(false);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (value.length < 2) {
      setResults([]);
      return;
    }

    setSearching(true);
    const found = await pianoService.search(value);
    setResults(found);
    setSearching(false);
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Rechercher un piano…"
          value={query}
          onChange={handleSearch}
          className="pl-10 h-11"
        />
      </div>

      {searching && (
        <div className="flex items-center justify-center py-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-1">
          {results.map((piano) => (
            <button
              key={piano.id}
              onClick={() => onSelect(piano)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors hover:bg-black/5 dark:hover:bg-white/5"
            >
              <div>
                <div className="font-medium text-black dark:text-white">{piano.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {piano.manufacturer} • {piano.model}
                </div>
              </div>
              <span className="text-xs font-medium text-gray-400">Sélectionner</span>
            </button>
          ))}
        </div>
      )}

      {query.length >= 2 && results.length === 0 && !searching && (
        <p className="text-xs text-gray-400">Aucun résultat</p>
      )}
    </div>
  );
}