import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function DetailGrid({
  title,
  items,
  className,
}: {
  title: string;
  items: { label: string; value: React.ReactNode }[];
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="rounded-lg bg-muted/50 px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{item.label}</p>
            <div className="mt-1 text-sm font-medium text-foreground">{item.value}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function Timeline({
  title,
  events,
}: {
  title: string;
  events: { label: string; at: string; detail?: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.length === 0 ? <p className="text-sm text-muted-foreground">No timeline events.</p> : null}
        {events.map((event, index) => (
          <div key={`${event.label}-${index}`} className="relative pl-5">
            <span className={cn("absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-gold", index === events.length - 1 ? "ring-4 ring-gold/20" : "")} />
            {index < events.length - 1 ? <span className="absolute left-[4px] top-4 h-[calc(100%+8px)] w-px bg-muted" /> : null}
            <p className="text-sm font-medium">{event.label}</p>
            <p className="text-xs text-muted-foreground">{event.at}</p>
            {event.detail ? <p className="mt-1 text-xs text-muted-foreground">{event.detail}</p> : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
