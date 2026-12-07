import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime, toStatusKey } from "@/lib/format";
import { formatUserName } from "@/lib/user-name";

export type ActivityTableRow = {
  id: string;
  at: string;
  customer: { id: string; firstName: string; lastName: string; otherName: string | null; email: string } | null;
  event: string;
  detail: string;
  amount: string | null;
  status: string | null;
  href: string | null;
};

export function ActivityTable({ rows, showCustomer = true }: { rows: ActivityTableRow[]; showCustomer?: boolean }) {
  return (
    <DataTable
      emptyTitle="No activity recorded"
      columns={[
        { key: "when", label: "When" },
        ...(showCustomer ? [{ key: "customer", label: "Customer" }] : []),
        { key: "event", label: "Event" },
        { key: "detail", label: "Details" },
        { key: "amount", label: "Amount" },
        { key: "status", label: "Status" },
        { key: "view", label: "" },
      ]}
      rows={rows.map((row) => [
        <span key="w" className="whitespace-nowrap">{formatDateTime(row.at)}</span>,
        ...(showCustomer
          ? [
            row.customer ? (
              <Link key="c" href={`/admin/customers/${row.customer.id}`} className="block hover:underline">
                <p className="font-medium">{formatUserName(row.customer)}</p>
                <p className="text-xs text-muted-foreground">{row.customer.email}</p>
              </Link>
            ) : (
              <span key="c">—</span>
            ),
          ]
          : []),
        <span key="e" className="font-medium">{row.event}</span>,
        <span key="d" className="block max-w-md break-words text-sm text-muted-foreground">{row.detail || "—"}</span>,
        <span key="a" className="whitespace-nowrap">{row.amount ?? "—"}</span>,
        row.status ? <StatusBadge key="s" status={toStatusKey(row.status)} /> : <span key="s">—</span>,
        row.href ? (
          <Link key="v" href={row.href} className="text-sm text-gold-soft hover:underline">
            View
          </Link>
        ) : (
          <span key="v" />
        ),
      ])}
    />
  );
}
