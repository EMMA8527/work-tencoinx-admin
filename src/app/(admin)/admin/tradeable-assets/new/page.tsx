import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { TradeableAssetForm } from "@/components/tradeable-assets/asset-form";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { EMPTY_ASSET } from "@/lib/validation/tradeable-asset";

export default async function NewTradeableAssetPage() {
  await requirePermission(API_PERMISSION.SETTINGS_MANAGE);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Add tradeable asset"
        description="Add a token and the blockchains customers can buy or sell it on."
        actions={
          <Button asChild variant="secondary" size="sm">
            <Link href="/admin/tradeable-assets">
              <ArrowLeft className="h-4 w-4" /> Tradeable assets
            </Link>
          </Button>
        }
      />
      <TradeableAssetForm initial={EMPTY_ASSET} canManage />
    </div>
  );
}
