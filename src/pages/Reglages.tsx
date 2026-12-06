import * as React from "react";
import { SettingCategory } from "@/components/settings/SettingCategory";
import { AudioSettings } from "@/components/settings/AudioSettings";
import { DetectionSettings } from "@/components/settings/DetectionSettings";
import { TuningSettings } from "@/components/settings/TuningSettings";
import { MotorSettings } from "@/components/settings/MotorSettings";
import { ConnectionSettings } from "@/components/settings/ConnectionSettings";
import { GeneralSettings } from "@/components/settings/GeneralSettings";

export default function Reglages() {
  return (
    <div className="min-h-dvh bg-background safe-area-bottom pb-28">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-black dark:text-white tracking-tight">
            Réglages
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Configurez l'application et la connexion au Raspberry Pi
          </p>
        </div>

        <div className="space-y-6">
          <SettingCategory title="Audio" description="Configuration du périphérique d'entrée audio">
            <AudioSettings />
          </SettingCategory>

          <SettingCategory title="Détection" description="Paramètres d'analyse du signal et de détection de fréquence">
            <DetectionSettings />
          </SettingCategory>

          <SettingCategory title="Accordage" description="Tempérament, fréquence de référence et étalement">
            <TuningSettings />
          </SettingCategory>

          <SettingCategory title="Moteur" description="Configuration du moteur pas à pas">
            <MotorSettings />
          </SettingCategory>

          <SettingCategory title="Connexion" description="Connexion au Raspberry Pi">
            <ConnectionSettings />
          </SettingCategory>

          <SettingCategory title="Général" description="Langue, thème et notifications">
            <GeneralSettings />
          </SettingCategory>
        </div>
      </div>
    </div>
  );
}