import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { ADMIN_AUDIT_LABELS } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";

export type AdminAuditRow = {
  id: string;
  adminId: string | null;
  adminName: string | null;
  adminEmail: string | null;
  action: string;
  resource: string;
  resourceId: string | null;
  description: string | null;
  result: string;
  ipAddress: string | null;
  createdAt: string;
};

const RESOURCE_LINKS: Record<string, (id: string) => string> = {
  admin: (id) => `/admin/team/${id}`,
  customer: (id) => `/admin/customers/${id}`,
  tradeable_asset: (id) => `/admin/tradeable-assets/${id}`,
  fiat_currency: (id) => `/admin/exchange-rates/${id}`,
  exchange_rate: (id) => `/admin/exchange-rates/${id}`,
};

export function AdminAuditTable({ rows, showAdmin = true }: { rows: AdminAuditRow[]; showAdmin?: boolean }) {
  return (
    <DataTable
      emptyTitle="No activity recorded yet"
      columns={[
        { key: "when", label: "When" },
        ...(showAdmin ? [{ key: "admin", label: "Admin" }] : []),
        { key: "action", label: "Action" },
        { key: "details", label: "Details" },
        { key: "result", label: "Result" },
        { key: "ip", label: "IP" },
      ]}
      rows={rows.map((log) => {
        const link = log.resourceId ? RESOURCE_LINKS[log.resource]?.(log.resourceId) : null;
        return [
          <span key="w" className="whitespace-nowrap">{formatDateTime(log.createdAt)}</span>,
          ...(showAdmin
            ? [
              log.adminId ? (
                <Link key="a" href={`/admin/team/${log.adminId}`} className="block hover:underline">
                  <p className="font-medium">{log.adminName ?? "—"}</p>
                  <p className="text-xs text-muted-foreground">{log.adminEmail}</p>
                </Link>
              ) : (
                <span key="a">{log.adminEmail ?? "—"}</span>
              ),
            ]
            : []),
          <div key="ac">
            <p className="font-medium">{ADMIN_AUDIT_LABELS[log.action] ?? log.action}</p>
            <p className="text-xs text-muted-foreground">{log.action}</p>
          </div>,
          <div key="d" className="max-w-md">
            <p className="text-sm">{log.description || "—"}</p>
            {link ? (
              <Link href={link} className="text-xs text-gold-soft hover:underline">
                View {log.resource.replaceAll("_", " ")}
              </Link>
            ) : null}
          </div>,
          <StatusBadge key="r" status={log.result} />,
          <span key="ip" className="text-xs text-muted-foreground">{log.ipAddress || "—"}</span>,
        ];
      })}
    />
  );
}
