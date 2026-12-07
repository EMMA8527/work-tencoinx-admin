import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { isObjectId } from "@/lib/ids";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { inviteAdmin } from "@/lib/services/team";

export const POST = apiHandler(
  {
    permission: API_PERMISSION.TEAM_INVITE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.TEAM_INVITE,
      resource: "admin",
      resourceId: (_ctx, data) => (data as { id?: string } | null)?.id,
      describe: ({ body }) => `Invited ${body.name} <${body.email}>`,
      metadata: ({ body }) => ({ name: body.name, email: body.email, roleId: body.roleId }),
    },
    body: z.object({
      name: z.string().trim().min(2, "Enter the admin's full name"),
      email: z.string().trim().email("Enter a valid email"),
      roleId: z.string().refine(isObjectId, "Select a role"),
    }),
  },
  async ({ body, admin }) => inviteAdmin(body, admin),
);
