import * as React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useConnection } from "@/hooks/useTuningData";
import { useToast } from "@/hooks/use-toast";
import { Wifi, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConnectionSettings() {
  const [ipAddress, setIpAddress] = React.useState("192.168.1.100");
  const [port, setPort] = React.useState("8080");
  const [autoReconnect, setAutoReconnect] = React.useState(true);
  const { connectionState, connect, disconnect } = useConnection();
  const { toast } = useToast();

  const handleConnect = () => {
    connect(ipAddress, parseInt(port) || 8080);
    toast({
      title: "Connexion",
      description: `Tentative de connexion à ${ipAddress}:${port}`,
    });
  };

  const handleDisconnect = () => {
    disconnect();
    toast({
      title: "Déconnexion",
      description: "Déconnecté du Raspberry Pi",
    });
  };

  const isConnected = connectionState?.status === "connected";

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Adresse IP du Raspberry Pi</Label>
        <Input
          value={ipAddress}
          onChange={(e) => setIpAddress(e.target.value)}
          placeholder="192.168.1.100"
          className="h-10"
        />
      </div>

      <div className="space-y-2">
        <Label>Port</Label>
        <Input
          type="number"
          value={port}
          onChange={(e) => setPort(e.target.value)}
          placeholder="8080"
          className="h-10"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch className="glass-switch" checked={autoReconnect} onCheckedChange={setAutoReconnect} />
            <div>
              <div className="text-sm text-black dark:text-white">Reconnexion automatique</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Reconnecter automatiquement en cas de coupure</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-2 h-2 rounded-full",
            isConnected ? "bg-green-500" : "bg-gray-400",
          )} />
          <span className={cn(
            "text-sm font-medium",
            isConnected ? "text-green-500 dark:text-green-400" : "text-gray-500",
          )}>
            {isConnected ? "Connecté" : "Déconnecté"}
          </span>
        </div>
        <Button
          onClick={isConnected ? handleDisconnect : handleConnect}
          variant={isConnected ? "outline" : "default"}
          className="flex items-center gap-2 h-10 rounded-xl"
        >
          {isConnected ? (
            <>
              <RotateCcw className="h-4 w-4" /> Déconnecter
            </>
          ) : (
            <>
              <Wifi className="h-4 w-4" /> Connecter
            </>
          )}
        </Button>
      </div>

      {connectionState?.status === "error" && window.location.protocol === "https:" && (
        <p role="status" className="text-xs text-gray-400">
          Connexion impossible depuis cette page sécurisée : le Raspberry Pi doit prendre en charge WSS (WebSocket sécurisé). Le mode démonstration reste disponible.
        </p>
      )}

      {connectionState?.lastConnected && (
        <div className="pt-2">
          <span className="text-[10px] text-gray-400">
            Dernière connexion: {new Date(connectionState.lastConnected).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
}