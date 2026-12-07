import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { resendInvite } from "@/lib/services/team";

export const POST = apiHandler(
  {
    permission: API_PERMISSION.TEAM_INVITE,
    audit: { action: ADMIN_AUDIT_ACTIONS.TEAM_INVITE_RESEND, resource: "admin", describe: () => "Resent invite email" },
  },
  async ({ params, admin }) => {
    await resendInvite(objectIdParam(params), admin);
  },
);
