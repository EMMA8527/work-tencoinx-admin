import { cn } from "@/lib/utils";
import { EmptyState } from "./empty-state";

export function DataTable({
  columns,
  rows,
  emptyTitle,
}: {
  columns: { key: string; label: string; className?: string }[];
  rows: React.ReactNode[][];
  emptyTitle?: string;
}) {
  if (rows.length === 0) {
    return <EmptyState title={emptyTitle} />;
  }

  return (
    <div className="-mx-1 overflow-hidden rounded-xl border border-border bg-card shadow-[0_1px_0_rgba(20,37,68,0.03)] sm:mx-0">
      <div className="overflow-x-auto">
        <table className="min-w-[640px] w-full text-left text-sm">
          <thead className="bg-muted/50 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn("whitespace-nowrap px-3 py-3.5 font-semibold sm:px-4", col.className)}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="border-t border-border/80 transition hover:bg-muted/35"
              >
                {row.map((cell, j) => (
                  <td key={j} className={cn("px-3 py-3.5 align-middle sm:px-4", columns[j]?.className)}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
