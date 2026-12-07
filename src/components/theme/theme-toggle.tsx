"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ORDER = ["light", "dark", "system"] as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="secondary" size="icon" aria-label="Theme" className={cn("shrink-0", className)}>
        <Sun className="h-4 w-4 opacity-40" />
      </Button>
    );
  }

  const current = (theme as (typeof ORDER)[number]) || "system";
  const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
  const Icon = current === "system" ? Monitor : resolvedTheme === "light" ? Sun : Moon;
  const label =
    current === "system" ? "System theme" : current === "light" ? "Light mode" : "Dark mode";

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={`${label}. Click for ${next}`}
      title={`${label} · click for ${next}`}
      className={cn("shrink-0", className)}
      onClick={() => setTheme(next)}
    >
      <Icon className="h-4 w-4" />
    </Button>
  );
}
