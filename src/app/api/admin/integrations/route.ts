import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { getApiKeyOverview, updateApiKeys } from "@/lib/services/platform";

export const GET = apiHandler({ permission: API_PERMISSION.DEVELOPER_VIEW }, async () => getApiKeyOverview());

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.DEVELOPER_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.INTEGRATIONS_UPDATE,
      resource: "platform_settings",
      // Field names only — credential values are never written to the audit log.
      describe: ({ body }) => `Updated ${changedKeys(body.values).join(", ") || "no fields"}`,
      metadata: ({ body }) => ({ fields: changedKeys(body.values) }),
    },
    body: z.object({ values: z.record(z.string(), z.string().max(2000)) }),
  },
  async ({ body, admin }) => {
    await updateApiKeys(body.values, admin.email);
  },
);

function changedKeys(values: Record<string, string>) {
  return Object.entries(values)
    .filter(([, value]) => value.trim() !== "")
    .map(([key]) => key);
}
