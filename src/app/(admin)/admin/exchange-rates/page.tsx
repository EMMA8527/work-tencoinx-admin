import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatStrip } from "@/components/shared/stat-strip";
import { FilterBar, FilterSearch } from "@/components/shared/filter-bar";
import { Pagination } from "@/components/shared/pagination";
import { ImportDefaultsButton } from "@/components/currencies/import-defaults-button";
import { SyncRateButton } from "@/components/currencies/sync-rate-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listCurrencies } from "@/lib/services/currencies";
import { formatAmount, formatDateTime } from "@/lib/format";

export default async function ExchangeRatesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; pageSize?: string }>;
}) {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const sp = await searchParams;
  const data = await loadPageData<ApiData<typeof listCurrencies>>("/currencies", sp);
  const { items, missingDefaults, stats } = data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Exchange Rates"
        description="Supported countries and currencies, with the USD rate each one uses. Rates only change when you sync them here; the sell rate is used for conversions across the app."
        actions={canManage ? <ImportDefaultsButton missingDefaults={missingDefaults} /> : null}
      />
      <StatStrip
        items={[
          {
            label: "Supported countries",
            value: String(stats.activeCountries),
            hint: `${stats.countries - stats.activeCountries} inactive`,
          },
          { label: "Currencies", value: String(stats.currencies) },
          {
            label: "Currencies without a rate",
            value: String(stats.currenciesWithoutRate),
            tone: stats.currenciesWithoutRate > 0 ? "warning" : "success",
            hint: "Buy, sell and balances in USD fail until synced",
          },
          {
            label: "Defaults not imported",
            value: String(missingDefaults),
            tone: missingDefaults > 0 ? "gold" : "default",
          },
        ]}
      />
      <FilterBar pageSize={sp.pageSize}>
        <FilterSearch defaultValue={sp.q} placeholder="Search country, country code or currency..." />
      </FilterBar>
      <DataTable
        emptyTitle={
          sp.q ? "No countries match this search." : "No countries yet. Use Import defaults to add the supported countries."
        }
        columns={[
          { key: "country", label: "Country" },
          { key: "currency", label: "Currency" },
          { key: "status", label: "Status" },
          { key: "buy", label: "Buy" },
          { key: "sell", label: "Sell (app rate)" },
          { key: "synced", label: "Last synced" },
          { key: "actions", label: "" },
        ]}
        rows={items.map((config) => [
          <div key="c" className="flex items-center gap-2">
            <span className="text-xl leading-none">{config.flag}</span>
            <div>
              <p className="font-medium">{config.country}</p>
              <p className="text-xs text-muted-foreground">
                {config.countryCode} · {config.phonePrefix || "—"} · {config.customerCount} customers
              </p>
            </div>
          </div>,
          <div key="cur">
            <p className="font-medium">
              {config.currencyCode} <span className="text-muted-foreground">{config.symbol}</span>
            </p>
            <p className="text-xs text-muted-foreground">{config.currencyName}</p>
          </div>,
          <div key="s" className="flex max-w-[220px] flex-wrap gap-1">
            <Badge variant={config.isActive ? "success" : "secondary"}>{config.isActive ? "Supported" : "Inactive"}</Badge>
            {!config.depositEnabled ? <Badge variant="warning">Deposits off</Badge> : null}
            {!config.withdrawEnabled ? <Badge variant="warning">Withdrawals off</Badge> : null}
            {config.tierCount === 0 ? <Badge variant="danger">No KYC tiers</Badge> : null}
          </div>,
          config.rate ? formatAmount(config.rate.buy, config.currencyCode) : "—",
          config.rate ? (
            <span key="sell" className="font-medium">
              {formatAmount(config.rate.sell, config.currencyCode)}
            </span>
          ) : (
            <Badge key="sell" variant="warning">Not synced</Badge>
          ),
          <span key="t" className="text-xs text-muted-foreground">
            {formatDateTime(config.rate?.syncedAt)}
          </span>,
          <div key="x" className="flex items-center justify-end gap-1">
            {canManage ? <SyncRateButton configId={config.id} currency={config.currencyCode} /> : null}
            <Button asChild size="sm" variant="ghost">
              <Link href={`/admin/exchange-rates/${config.id}`}>{canManage ? "Edit" : "View"}</Link>
            </Button>
          </div>,
        ])}
      />
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        basePath="/admin/exchange-rates"
        query={{ q: sp.q }}
        noun="countries"
      />
      <p className="text-xs text-muted-foreground">
        Countries that share a currency (for example XOF) share one rate, so syncing either one updates both.
      </p>
    </div>
  );
}
