import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { TradeableAssetForm } from "@/components/tradeable-assets/asset-form";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getTradeableAsset } from "@/lib/services/tradeable-assets";
import { isObjectId } from "@/lib/ids";
import { formatDateTime } from "@/lib/format";

export default async function EditTradeableAssetPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const { id } = await params;
  if (!isObjectId(id)) notFound();

  const asset = await loadPageData<ApiData<typeof getTradeableAsset>>(`/tradeable-assets/${id}`);

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${asset.symbol} · ${asset.name}`}
        description={`Last changed ${formatDateTime(asset.updatedAt ?? asset.createdAt)}${asset.modifiedBy ? ` by ${asset.modifiedBy}` : ""}.`}
        actions={
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/tradeable-assets">
              <ArrowLeft className="h-4 w-4" /> Tradeable assets
            </Link>
          </Button>
        }
      />
      <TradeableAssetForm
        assetId={asset.id}
        canManage={canManage}
        initial={{
          symbol: asset.symbol,
          name: asset.name,
          decimals: asset.decimals,
          logoUrl: asset.logoUrl ?? "",
          buyEnabled: asset.buyEnabled,
          sellEnabled: asset.sellEnabled,
          sortOrder: asset.sortOrder,
          blockchains: asset.blockchains,
        }}
      />
    </div>
  );
}
