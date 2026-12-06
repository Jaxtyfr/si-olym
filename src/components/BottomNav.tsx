import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  Piano,
  Play,
  Sliders,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
};

const NAV_ITEMS: NavItem[] = [
  { id: "accordage", label: "Accordage", icon: SlidersHorizontal, path: "/accordage" },
  { id: "piano", label: "Piano", icon: Piano, path: "/piano" },
  { id: "commandes", label: "Commandes", icon: Play, path: "/commandes" },
  { id: "reglages", label: "Réglages", icon: Sliders, path: "/reglages" },
];

interface BottomNavProps {
  activeTab: string;
  onTabChange: (path: string) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  return (
    <nav
      className={cn(
        "glass-nav fixed bottom-0 left-0 right-0 z-50",
        "flex items-center justify-center gap-1 px-3 pt-2.5 pb-safe",
        "safe-area-bottom",
      )}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.path)}
            className={cn(
              "touch-target flex flex-col items-center justify-center gap-1.5",
              "w-16 h-14 rounded-2xl transition-smooth",
              isActive
                ? "bg-white/85 dark:bg-white/10 border border-white/60 dark:border-white/20 text-black dark:text-white shadow-sm"
                : "text-gray-400 dark:text-gray-500 hover:bg-white/40 dark:hover:bg-white/10",
            )}
            aria-pressed={isActive}
          >
            <Icon className={cn("h-5 w-5", isActive ? "" : "opacity-60")} />
            <span
              className={cn(
                "text-[10px] font-medium leading-none",
                isActive ? "font-semibold" : "font-normal",
              )}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}