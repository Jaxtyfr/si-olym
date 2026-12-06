import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  bordered?: boolean;
  shadowed?: boolean;
}

export function GlassPanel({
  className,
  children,
  padding = "md",
  bordered = true,
  shadowed = true,
  ...props
}: GlassPanelProps) {
  const paddingClasses = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <div
      className={cn(
        "glass-panel",
        bordered && "border",
        shadowed && "shadow-sm",
        paddingClasses[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
  padding?: "none" | "sm" | "md";
}

export function GlassCard({
  className,
  children,
  padding = "md",
  ...props
}: GlassCardProps) {
  const paddingClasses = {
    none: "",
    sm: "p-3",
    md: "p-5",
  };

  return (
    <div
      className={cn("glass-card", paddingClasses[padding], className)}
      {...props}
    >
      {children}
    </div>
  );
}