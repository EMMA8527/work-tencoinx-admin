import { z } from "zod";
import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { setAdminEnabled } from "@/lib/services/team";

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.TEAM_MANAGE,
    audit: {
      action: ({ body }) => (body.enabled ? ADMIN_AUDIT_ACTIONS.TEAM_ENABLE : ADMIN_AUDIT_ACTIONS.TEAM_DISABLE),
      resource: "admin",
      describe: ({ body }, data) => {
        const target = (data as { name: string; email: string }).name;
        return body.enabled ? `Enabled ${target}` : `Disabled ${target}${body.reason ? `: ${body.reason}` : ""}`;
      },
      metadata: ({ body }) => ({ enabled: body.enabled, reason: body.reason ?? null }),
    },
    body: z.object({ enabled: z.boolean(), reason: z.string().max(500).optional() }),
  },
  async ({ params, body, admin }) => setAdminEnabled(objectIdParam(params), body.enabled, admin, body.reason),
);
