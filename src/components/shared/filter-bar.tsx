import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function FilterBar({
  children,
  className,
  actionLabel = "Apply",
  pageSize,
}: {
  children: React.ReactNode;
  className?: string;
  actionLabel?: string;
  /** Current rows-per-page, kept when the filters are submitted. */
  pageSize?: string;
}) {
  return (
    <form
      className={cn(
        "grid gap-2 rounded-xl border border-border bg-card p-3 shadow-[0_1px_0_rgba(20,37,68,0.03)] sm:grid-cols-2 lg:grid-cols-[1fr_repeat(3,minmax(0,180px))_auto]",
        className,
      )}
    >
      {pageSize ? <input type="hidden" name="pageSize" value={pageSize} /> : null}
      {children}
      <Button type="submit" variant="secondary" className="w-full lg:w-auto">
        {actionLabel}
      </Button>
    </form>
  );
}

export function FilterSearch({
  name = "q",
  defaultValue,
  placeholder,
}: {
  name?: string;
  defaultValue?: string;
  placeholder: string;
}) {
  return (
    <Input name={name} defaultValue={defaultValue} placeholder={placeholder} className="bg-brand-elevated" />
  );
}

export function FilterSelect({
  name,
  defaultValue,
  options,
  allLabel,
}: {
  name: string;
  defaultValue?: string;
  allLabel: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue || ""}
      className="h-10 w-full rounded-lg border border-border bg-brand-elevated px-3 text-sm text-foreground"
    >
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
