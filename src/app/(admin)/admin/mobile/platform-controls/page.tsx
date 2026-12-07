import { DeskPanel, DeskShell } from "@/components/shared/desk-shell";
import { PlatformControls } from "@/components/settings/platform-controls";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getPlatformControls } from "@/lib/services/platform";
import { formatDateTime } from "@/lib/format";

export default async function PlatformControlsPage() {
  const admin = await requirePermission(API_PERMISSION.SETTINGS_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_MANAGE);
  const settings = await loadPageData<ApiData<typeof getPlatformControls>>("/settings");

  return (
    <DeskShell
      title="Platform Controls"
      description={`Maintenance mode and feature switches applied by the backend and the mobile app. Last changed ${formatDateTime(settings.updatedAt)}${settings.modifiedBy ? ` by ${settings.modifiedBy}` : ""}.`}
      chips={["Maintenance mode", "Feature switches"]}
      accent="orange"
    >
      <DeskPanel title="Platform controls" meta="Changes apply to every customer immediately">
        <PlatformControls
          canManage={canManage}
          maintenanceMode={settings.maintenanceMode}
          maintenanceMessage={settings.maintenanceMessage}
          features={settings.features}
        />
      </DeskPanel>
      {!canManage ? (
        <p className="text-sm text-muted-foreground">
          You can view platform controls but need settings:manage to change them.
        </p>
      ) : null}
    </DeskShell>
  );
}
