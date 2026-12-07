import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-gold/30 bg-gold/15 text-gold-soft",
        success: "border-success/30 bg-success-soft text-[hsl(var(--success-fg))]",
        warning: "border-warning/30 bg-warning-soft text-[hsl(var(--warning-fg))]",
        danger: "border-danger/30 bg-danger-soft text-[hsl(var(--danger-fg))]",
        secondary: "border-border bg-muted text-muted-foreground",
        info: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
