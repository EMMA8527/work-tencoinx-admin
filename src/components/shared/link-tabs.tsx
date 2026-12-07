import Link from "next/link";
import { cn } from "@/lib/utils";

/** Server-rendered tabs that switch via the URL (keeps filters shareable). */
export function LinkTabs({
  tabs,
  active,
}: {
  tabs: { value: string; label: string; href: string }[];
  active: string;
}) {
  return (
    <div className="mb-4 inline-flex h-10 items-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground">
      {tabs.map((tab) => (
        <Link
          key={tab.value}
          href={tab.href}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all",
            tab.value === active ? "bg-gold/20 text-gold-soft" : "hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
