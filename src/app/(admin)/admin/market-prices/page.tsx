import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatStrip } from "@/components/shared/stat-strip";
import { Badge } from "@/components/ui/badge";
import { SyncMarketPricesButton } from "@/components/market-prices/sync-market-prices-button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import { formatAmount, formatDateTime } from "@/lib/format";
import type { getMarketPriceOverview } from "@/lib/services/market-prices";

export default async function MarketPricesPage() {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const data = await loadPageData<ApiData<typeof getMarketPriceOverview>>("/market-prices");

  return (
    <div className="space-y-5">
      <PageHeader
        title="Market Prices"
        description="The latest 100 CoinMarketCap USD listings are indexed here. The market API uses this snapshot when live providers are unavailable."
        actions={canManage ? <SyncMarketPricesButton /> : null}
      />
      <StatStrip
        items={[
          { label: "Indexed assets", value: String(data.total), hint: `Quoted in ${data.quoteCurrency}` },
          {
            label: "Last synced",
            value: formatDateTime(data.syncedAt),
            tone: data.syncedAt ? "success" : "warning",
          },
        ]}
      />
      <DataTable
        emptyTitle="No market prices indexed yet. Sync prices to create the fallback snapshot."
        columns={[
          { key: "rank", label: "Rank" },
          { key: "asset", label: "Asset" },
          { key: "price", label: "Price" },
          { key: "change", label: "24h change" },
          { key: "market-cap", label: "Market cap" },
        ]}
        rows={data.prices.map((price) => [
          price.rank,
          <div key="asset">
            <p className="font-medium">{price.name}</p>
            <p className="text-xs text-muted-foreground">{price.symbol}</p>
          </div>,
          formatAmount(price.price, data.quoteCurrency, price.price < 1 ? 8 : 2),
          <Badge key="change" variant={price.change24h < 0 ? "danger" : "success"}>
            {price.change24h.toFixed(2)}%
          </Badge>,
          formatAmount(price.marketCap, data.quoteCurrency, 0),
        ])}
      />
    </div>
  );
}
