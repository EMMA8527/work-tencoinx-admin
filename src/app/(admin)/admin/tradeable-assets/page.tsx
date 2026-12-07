import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatStrip } from "@/components/shared/stat-strip";
import { FilterBar, FilterSearch } from "@/components/shared/filter-bar";
import { Pagination } from "@/components/shared/pagination";
import { AssetRowActions, AssetToggle } from "@/components/tradeable-assets/asset-row-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listTradeableAssets } from "@/lib/services/tradeable-assets";
import { formatDateTime } from "@/lib/format";

export default async function TradeableAssetsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; pageSize?: string }>;
}) {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const sp = await searchParams;
  const data = await loadPageData<ApiData<typeof listTradeableAssets>>("/tradeable-assets", sp);
  const { items: assets, stats } = data;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tradeable Assets"
        description="Tokens and blockchains customers can buy and sell in the app. Changes apply immediately."
        actions={
          canManage ? (
            <Button asChild size="sm">
              <Link href="/admin/tradeable-assets/new">
                <Plus className="h-4 w-4" /> Add asset
              </Link>
            </Button>
          ) : null
        }
      />
      <StatStrip
        items={[
          { label: "Assets", value: String(stats.assets) },
          { label: "Buy enabled", value: String(stats.buyEnabled), tone: "success" },
          { label: "Sell enabled", value: String(stats.sellEnabled), tone: "gold" },
          { label: "Active blockchains", value: String(stats.activeChains) },
        ]}
      />
      <FilterBar pageSize={sp.pageSize}>
        <FilterSearch defaultValue={sp.q} placeholder="Search symbol or name..." />
      </FilterBar>
      <DataTable
        emptyTitle={sp.q ? "No assets match this search" : "No tradeable assets yet"}
        columns={[
          { key: "asset", label: "Asset" },
          { key: "chains", label: "Blockchains" },
          { key: "buy", label: "Buy" },
          { key: "sell", label: "Sell" },
          { key: "order", label: "Order" },
          { key: "updated", label: "Updated" },
          { key: "actions", label: "" },
        ]}
        rows={assets.map((asset) => [
          <div key="a">
            <p className="font-medium">{asset.symbol}</p>
            <p className="text-xs text-muted-foreground">
              {asset.name} · {asset.decimals} decimals
            </p>
          </div>,
          <div key="c" className="flex max-w-xs flex-wrap gap-1">
            {asset.blockchains.length === 0 ? (
              <span className="text-xs text-muted-foreground">None</span>
            ) : (
              asset.blockchains.map((chain) => (
                <Badge key={chain.blockchain} variant={chain.isActive ? "info" : "secondary"} title={chain.blockchain}>
                  {chain.displayName}
                  {chain.isActive ? "" : " (off)"}
                </Badge>
              ))
            )}
          </div>,
          <AssetToggle
            key="b"
            id={asset.id}
            field="buyEnabled"
            checked={asset.buyEnabled}
            label={`${asset.symbol} buy`}
            disabled={!canManage}
          />,
          <AssetToggle
            key="s"
            id={asset.id}
            field="sellEnabled"
            checked={asset.sellEnabled}
            label={`${asset.symbol} sell`}
            disabled={!canManage}
          />,
          String(asset.sortOrder),
          <div key="u">
            <p>{formatDateTime(asset.updatedAt ?? asset.createdAt)}</p>
            {asset.modifiedBy ? <p className="text-xs text-muted-foreground">{asset.modifiedBy}</p> : null}
          </div>,
          <AssetRowActions key="x" id={asset.id} symbol={asset.symbol} canManage={canManage} />,
        ])}
      />
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        basePath="/admin/tradeable-assets"
        query={{ q: sp.q }}
        noun="assets"
      />
    </div>
  );
}
