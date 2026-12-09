import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSettingsStore } from "@/stores/settingsStore";
import { useConnectionStore } from "@/stores/connectionStore";

export function GeneralSettings() {
  const { local, setLocal } = useSettingsStore();
  const connected = useConnectionStore((s) => s.status === "connected");

  // Applique le thème immédiatement (dark par défaut ; clair à venir sur le même système de rayons).
  React.useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark = local.theme === "dark" || (local.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("light-theme", !dark);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [local.theme]);

  const requestNotifications = async (v: boolean) => {
    if (v && "Notification" in window && Notification.permission === "default") {
      const p = await Notification.requestPermission();
      if (p !== "granted") return;
    }
    setLocal({ notifications: v });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Langue</Label>
        <Select value={local.language} onValueChange={(v) => setLocal({ language: v as "fr" | "en" })}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="fr">Français</SelectItem>
            <SelectItem value="en">English</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Thème</Label>
        <Select value={local.theme} onValueChange={(v) => setLocal({ theme: v as "system" | "light" | "dark" })}>
          <SelectTrigger className="w-full h-12 rounded-full bg-black/40 border-white/15"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="system">Système</SelectItem>
            <SelectItem value="light">Clair</SelectItem>
            <SelectItem value="dark">Sombre</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm">Notifications</p>
          <p className="text-[11px] text-gray-400">Recevoir des notifications d'état</p>
          <p className="text-[11px] text-gray-500 mt-1">Sans serveur de notification, elles ne sont fiables qu'app ouverte (toasts + notifications système si la permission est accordée et l'app installée).</p>
        </div>
        <button role="switch" aria-checked={local.notifications}
          onClick={() => requestNotifications(!local.notifications)}
          className={"relative w-14 h-8 rounded-full transition-colors flex-shrink-0 " + (local.notifications ? "bg-green-500" : "bg-gray-700")}>
          <span className={"absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform " + (local.notifications && "translate-x-6")} />
        </button>
      </div>

      <p className="text-[11px] text-gray-500 pt-2">
        App v2.0 · Protocole v1{connected ? "" : " · Pi hors ligne"}
      </p>
    </div>
  );
}
