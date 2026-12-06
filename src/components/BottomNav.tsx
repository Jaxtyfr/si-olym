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
      className="glass-nav lg-tabs"
      data-active={NAV_ITEMS.findIndex((item) => item.id === activeTab)}
      aria-label="Navigation principale"
    >
      <span className="lg-lens" aria-hidden="true" />
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.path)}
            className={cn("lg-tab touch-target", isActive && "on")}
            aria-pressed={isActive}
            aria-label={item.label}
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