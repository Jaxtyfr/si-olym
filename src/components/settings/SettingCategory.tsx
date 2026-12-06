import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingCategoryProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SettingCategory({ title, description, children }: SettingCategoryProps) {
  const [open, setOpen] = React.useState(true);

  return (
    <div className="space-y-1">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full py-3 text-left"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-black/5 dark:bg-white/5">
            <ChevronDown className={cn("h-4 w-4 transition-transform", open ? "rotate-180" : "")} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-black dark:text-white tracking-tight">{title}</h3>
            {description && (
              <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
            )}
          </div>
        </div>
      </button>
      {open && <div className="mt-3 space-y-3">{children}</div>}
    </div>
  );
}