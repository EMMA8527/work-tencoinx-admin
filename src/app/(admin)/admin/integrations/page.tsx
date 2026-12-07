import { PageHeader } from "@/components/shared/page-header";
import { StatStrip } from "@/components/shared/stat-strip";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiKeyDialog } from "@/components/integrations/api-key-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getApiKeyOverview } from "@/lib/services/platform";
import { formatDateTime } from "@/lib/format";

export default async function IntegrationsPage() {
  const admin = await requirePermission(API_PERMISSION.DEVELOPER_VIEW);
  const canManage = hasPermission(admin.permissions, API_PERMISSION.DEVELOPER_MANAGE);
  const settings = await loadPageData<ApiData<typeof getApiKeyOverview>>("/integrations");
  const { providers } = settings;

  const configured = providers.filter((p) => p.configured).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Integrations"
        description="Provider API credentials used by the backend. Secrets are stored server-side and only the last four characters are shown."
      />
      <StatStrip
        items={[
          { label: "Providers", value: String(providers.length) },
          { label: "Configured here", value: String(configured), tone: "success" },
          { label: "Using environment", value: String(providers.length - configured), tone: "warning" },
          { label: "Last change", value: formatDateTime(settings.updatedAt), hint: settings.modifiedBy ?? undefined },
        ]}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {providers.map((provider) => (
          <Card key={provider.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
              <div>
                <CardTitle>{provider.name}</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">{provider.description}</p>
              </div>
              <StatusBadge status={provider.configured ? "connected" : "unconfigured"} />
            </CardHeader>
            <CardContent className="space-y-3">
              {provider.fields.map((field) => (
                <div key={field.key} className="rounded-lg bg-muted/50 px-3 py-2">
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{field.label}</p>
                  <p className="mt-1 break-all font-mono text-sm">
                    {field.display ?? <span className="font-sans text-muted-foreground">Not set — environment fallback</span>}
                  </p>
                </div>
              ))}
              {canManage ? (
                <ApiKeyDialog
                  provider={provider.name}
                  fields={provider.fields.map(({ key, label, secret, placeholder, value, isSet }) => ({
                    key,
                    label,
                    secret,
                    placeholder: placeholder ?? undefined,
                    value,
                    isSet,
                  }))}
                />
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
      {!canManage ? (
        <p className="text-sm text-muted-foreground">You need developer:manage to change API credentials.</p>
      ) : null}
    </div>
  );
}
