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
    <div className="glass-card p-5">
      <button onClick={() => setOpen(!open)} className="flex items-center justify-between w-full text-left">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
          {description && <p className="text-xs text-gray-400">{description}</p>}
        </div>
        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 ml-3">
          <ChevronDown className={cn("h-4 w-4 transition-transform", !open && "rotate-180")} />
        </div>
      </button>
      {open && <div className="mt-4 space-y-5">{children}</div>}
    </div>
  );
}
