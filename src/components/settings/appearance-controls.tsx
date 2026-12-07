"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { id: "light", label: "Light", hint: "Bright surfaces for daytime operations", icon: Sun },
  { id: "dark", label: "Dark", hint: "Low-glare console for extended sessions", icon: Moon },
  { id: "system", label: "System", hint: "Follow the device appearance setting", icon: Monitor },
] as const;

export function AppearanceControls() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}</div>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {OPTIONS.map((opt) => {
        const active = theme === opt.id;
        const Icon = opt.icon;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setTheme(opt.id)}
            className={cn(
              "rounded-xl border p-4 text-left transition",
              active ? "border-gold/50 bg-gold/10 shadow-sm" : "border-border bg-card hover:border-gold/30",
            )}
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
              <Icon className="h-4 w-4 text-gold" />
            </div>
            <p className="text-sm font-medium">{opt.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{opt.hint}</p>
          </button>
        );
      })}
    </div>
  );
}
