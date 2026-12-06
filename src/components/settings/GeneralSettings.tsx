import * as React from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export function GeneralSettings() {
  const [language, setLanguage] = React.useState("fr");
  const [theme, setTheme] = React.useState("system");
  const [notifications, setNotifications] = React.useState(true);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Langue</Label>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-full h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fr">Français</SelectItem>
            <SelectItem value="en">Anglais</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Thème</Label>
        <Select value={theme} onValueChange={setTheme}>
          <SelectTrigger className="w-full h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">Clair</SelectItem>
            <SelectItem value="dark">Sombre</SelectItem>
            <SelectItem value="system">Système</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch className="glass-switch" checked={notifications} onCheckedChange={setNotifications} />
            <div>
              <div className="text-sm text-black dark:text-white">Notifications</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Recevoir des notifications d'état</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}