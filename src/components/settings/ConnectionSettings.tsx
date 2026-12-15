import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { piService } from "@/lib/piService";
import { discoverPi } from "@/lib/piDiscovery";
import { useConnectionStore } from "@/stores/connectionStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const IP_RE = /^(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9])$/;

export function ConnectionSettings() {
  const { status, lastConnected } = useConnectionStore();
  const { local, setLocal } = useSettingsStore();
  const { toast } = useToast();
  const [ip, setIp] = React.useState(local.ip);
  const [port, setPort] = React.useState(String(local.port));
  const [sim, setSim] = React.useState(piService.isSimulation());
  const [scanning, setScanning] = React.useState(false);
  const [scanPct, setScanPct] = React.useState(0);

  const handleScan = async () => {
    if (scanning) return;
    setScanning(true);
    setScanPct(0);
    const found = await discoverPi(Number(port), local.ip, (t, total) => setScanPct(Math.round((t / total) * 100)));
    setScanning(false);
    if (found) {
      setIp(found.host);
      setLocal({ ip: found.host, port: found.port });
      piService.setMode("real");
      setSim(false);
      piService.start();
      toast({ title: "Raspberry Pi trouvé", description: found.host + " (" + found.latency_ms + " ms)" });
    } else {
      toast({ title: "Aucun Pi détecté", description: "Vérifiez que le Pi est allumé et sur le même réseau Wi-Fi.", variant: "destructive" });
    }
  };

  const dirty = ip !== local.ip || port !== String(local.port);
  const ipValid = IP_RE.test(ip.trim());
  const portValid = Number(port) >= 1 && Number(port) <= 65535;

  const label = {
    connected: { text: "Connecté", cls: "text-green-400" },
    connecting: { text: "Connexion…", cls: "text-orange-400" },
    disconnected: { text: "Déconnecté", cls: "text-gray-400" },
    error: { text: "Erreur", cls: "text-red-400" },
  }[status];

  const applyAndReconnect = () => {
    if (!ipValid || !portValid) return;
    setLocal({ ip: ip.trim(), port: Number(port) });
    piService.start();
    toast({ title: "Reconnexion", description: "Nouvelle adresse appliquée." });
  };

  const toggleConnect = () => {
    if (status === "connected") {
      piService.stop();
      toast({ title: "Déconnecté" });
    } else {
      piService.start();
    }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Mode simulation</Label>
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-400">Faux serveur intégré, pour tester sans matériel.</p>
          <button role="switch" aria-checked={sim}
            onClick={() => { const v = !sim; setSim(v); piService.setMode(v ? "simulation" : "real"); }}
            className={"relative w-14 h-8 rounded-full transition-colors flex-shrink-0 " + (sim ? "bg-green-500" : "bg-gray-700")}>
            <span className={"absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform " + (sim && "translate-x-6")} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Détection automatique</Label>
          <Button onClick={handleScan} variant="outline" className="h-9 rounded-full border-white/15 text-xs" disabled={sim || scanning}>
            {scanning ? "Scan " + scanPct + "%" : "Rechercher le Pi"}
          </Button>
        </div>
        <p className="text-[11px] text-gray-400">
          Recherche le Pi par nom d'hôte (piano-tuner.local, raspberrypi.local) puis balaye le réseau. Le Bluetooth n'est pas accessible depuis une page web : la liaison passe par le Wi-Fi (IP).
        </p>
      </div>

      <div className="space-y-2">
        <Label>Adresse IP du Raspberry Pi</Label>
        <Input value={ip} onChange={(e) => setIp(e.target.value)} placeholder="192.168.1.100" className="h-12 rounded-full bg-black/40 border-white/15" disabled={sim} />
        {!ipValid && <p className="text-xs text-red-400">Adresse IPv4 ou nom d'hôte invalide.</p>}
      </div>

      <div className="space-y-2">
        <Label>Port</Label>
        <div className="flex items-center gap-2">
          <Input type="number" value={port} onChange={(e) => setPort(e.target.value)} className="h-12 rounded-full bg-black/40 border-white/15 w-32" disabled={sim} />
          {!portValid && <span className="text-xs text-red-400">1 à 65535</span>}
        </div>
      </div>

      {dirty && (ipValid || portValid === false) && (
        <Button className="w-full h-12 rounded-full bg-[#f2f2f0] text-black" disabled={!ipValid || !portValid} onClick={applyAndReconnect}>
          Appliquer et reconnecter
        </Button>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-3 h-3 rounded-full",
            status === "connected" ? "bg-green-500" : status === "connecting" ? "bg-orange-400 animate-pulse" : status === "error" ? "bg-red-500" : "bg-gray-500",
          )} />
          <span className={cn("text-sm font-medium", label.cls)}>{label.text}</span>
        </div>
        <Button onClick={toggleConnect} variant="outline" className="h-10 rounded-full border-white/15 gap-2" disabled={status === "connecting"}>
          <RotateCcw className="h-4 w-4" /> {status === "connected" ? "Déconnecter" : "Connecter"}
        </Button>
      </div>

      {lastConnected && (
        <p className="text-xs text-gray-400">
          Dernière connexion : {new Date(lastConnected).toLocaleString("fr-FR")}
        </p>
      )}
    </div>
  );
}
