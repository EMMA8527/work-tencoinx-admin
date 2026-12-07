import Link from "next/link";
import { DeskPanel, DeskShell } from "@/components/shared/desk-shell";
import { Button } from "@/components/ui/button";
import { AppearanceControls } from "@/components/settings/appearance-controls";
import { LimitsForm } from "@/components/settings/limits-form";
import { FeesForm } from "@/components/settings/fees-form";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getPlatformControls } from "@/lib/services/platform";
import { formatDateTime } from "@/lib/format";

export default async function SettingsPage() {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const settings = await loadPageData<ApiData<typeof getPlatformControls>>("/settings");

  return (
    <DeskShell
      title="Settings"
      description={`Transaction limits and fees applied by the backend and the mobile app. Last changed ${formatDateTime(settings.updatedAt)}${settings.modifiedBy ? ` by ${settings.modifiedBy}` : ""}.`}
      chips={["Appearance", "Transaction limits", "Fees"]}
      accent="gold"
      actions={
        <Button asChild variant="secondary" size="sm">
          <Link href="/admin/mobile/platform-controls">Platform Controls</Link>
        </Button>
      }
    >
      <div className="grid gap-4">
        <DeskPanel title="Appearance" meta="Light / dark preference, saved in this browser">
          <AppearanceControls />
        </DeskPanel>
        <DeskPanel
          title="Transaction limits"
          meta="Per-transaction limits. Customer-currency limits apply in each customer's own fiat currency."
        >
          <LimitsForm canManage={canManage} limits={settings.limits} />
        </DeskPanel>
        <DeskPanel title="Fees" meta="Applied to fiat, crypto and trade transactions">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Exchange rates are managed per currency on the{" "}
              <Link href="/admin/exchange-rates" className="text-gold-soft hover:underline">
                Exchange Rates
              </Link>{" "}
              page.
            </p>
            <FeesForm canManage={canManage} fees={settings.fees} />
          </div>
        </DeskPanel>
      </div>
      {!canManage ? (
        <p className="text-sm text-muted-foreground">You can view settings but need settings:manage to change them.</p>
      ) : null}
    </DeskShell>
  );
}
