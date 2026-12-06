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
        "flex items-center justify-center gap-1 px-2 pb-4 pt-2",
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
              "touch-target flex flex-col items-center justify-center gap-1",
              "w-16 h-14 rounded-2xl transition-smooth",
              isActive
                ? "bg-white/70 dark:bg-black/60 text-black dark:text-white"
                : "text-gray-500 dark:text-gray-400 hover:bg-white/30 dark:hover:bg-white/10",
            )}
            aria-pressed={isActive}
          >
            <Icon className={cn("h-5 w-5", isActive ? "" : "opacity-70")} />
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