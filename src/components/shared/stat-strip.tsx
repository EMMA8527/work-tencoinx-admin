import { cn } from "@/lib/utils";

export function StatStrip({
  items,
  className,
}: {
  items: {
    label: string;
    value: string;
    hint?: string;
    tone?: "default" | "success" | "warning" | "danger" | "gold";
  }[];
  className?: string;
}) {
  const tones = {
    default: "text-foreground",
    success: "text-[hsl(var(--success-fg))]",
    warning: "text-[hsl(var(--warning-fg))]",
    danger: "text-[hsl(var(--danger-fg))]",
    gold: "text-gold-soft",
  };

  const accents = {
    default: "from-transparent to-transparent",
    success: "from-[hsl(var(--success-fg)/0.12)] to-transparent",
    warning: "from-[hsl(var(--warning-fg)/0.12)] to-transparent",
    danger: "from-[hsl(var(--danger-fg)/0.12)] to-transparent",
    gold: "from-[rgba(244,180,0,0.16)] to-transparent",
  };

  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4", className)}>
      {items.map((item) => {
        const tone = item.tone || "default";
        return (
          <div
            key={item.label}
            className={cn(
              "relative overflow-hidden rounded-xl border border-border bg-card p-3 shadow-[0_1px_0_rgba(20,37,68,0.03)] sm:p-4",
              "animate-fade-in",
            )}
          >
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b",
                accents[tone],
              )}
            />
            <p className="relative text-[11px] font-medium uppercase tracking-[0.04em] text-muted-foreground sm:text-xs">
              {item.label}
            </p>
            <p
              className={cn(
                "relative mt-1.5 text-lg font-semibold tracking-tight sm:text-xl",
                tones[tone],
              )}
            >
              {item.value}
            </p>
            {item.hint ? (
              <p className="relative mt-1 text-[11px] text-muted-foreground">{item.hint}</p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
