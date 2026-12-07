import { PageHeader } from "@/components/shared/page-header";
import { StatStrip } from "@/components/shared/stat-strip";
import { LinkTabs } from "@/components/shared/link-tabs";
import { DataTable } from "@/components/shared/data-table";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getReport, VolumeRow } from "@/lib/services/reports";
import { formatAmount, formatDate } from "@/lib/format";

const PERIODS = [7, 30, 90];

const TYPE_LABELS: Record<string, string> = {
  DEPOSIT: "Deposits",
  WITHDRAW: "Withdrawals",
  SEND: "Sent to members",
  RECEIVE: "Received from members",
  BUY_CRYPTO: "Buys",
  SELL_CRYPTO: "Sells",
};

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const { days } = await searchParams;
  const period = PERIODS.includes(Number(days)) ? Number(days) : 30;
  const report = await loadPageData<ApiData<typeof getReport>>("/reports", { days: String(period) });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description={`Platform activity since ${formatDate(report.since)}. Volumes count completed transactions only.`}
      />
      <LinkTabs
        active={String(period)}
        tabs={PERIODS.map((d) => ({ value: String(d), label: `Last ${d} days`, href: `/admin/reports?days=${d}` }))}
      />
      <StatStrip
        items={[
          { label: "New customers", value: report.customers.newCustomers.toLocaleString() },
          { label: "KYC verified", value: report.customers.kycVerified.toLocaleString(), tone: "success" },
          { label: "Phone verified", value: report.customers.phoneVerified.toLocaleString(), tone: "gold" },
          { label: "Customer sign-ins", value: report.customers.signIns.toLocaleString() },
        ]}
      />
      <VolumeSection title="Fiat" rows={report.fiat} decimals={2} />
      <VolumeSection title="Crypto" rows={report.crypto} decimals={8} />
      <VolumeSection title="Trades (fiat value)" rows={report.trades} decimals={2} />
    </div>
  );
}

function VolumeSection({ title, rows, decimals }: { title: string; rows: VolumeRow[]; decimals: number }) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">{title}</h2>
      <DataTable
        emptyTitle={`No ${title.toLowerCase()} activity in this period`}
        columns={[
          { key: "type", label: "Type" },
          { key: "currency", label: "Currency" },
          { key: "count", label: "Transactions" },
          { key: "completed", label: "Completed" },
          { key: "volume", label: "Completed volume" },
        ]}
        rows={rows.map((row) => [
          TYPE_LABELS[row.type] ?? row.type,
          row.currency,
          row.count.toLocaleString(),
          row.completed.toLocaleString(),
          <span key="v" className="font-medium">{formatAmount(row.volume, row.currency, decimals)}</span>,
        ])}
      />
    </section>
  );
}
