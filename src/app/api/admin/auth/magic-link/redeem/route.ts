import { z } from "zod";
import { publicApiHandler } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { recordAdminAudit } from "@/lib/api/audit";
import { redeemMagicLink } from "@/lib/auth/verify-magic-link";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";

/** Uses a magic link (once) and returns the session JWT for the caller to store. */
export const POST = publicApiHandler({ body: z.object({ token: z.string().min(1) }) }, async ({ req, body }) => {
  const result = await redeemMagicLink(body.token);

  if (!result.ok) {
    if (result.admin) {
      await recordAdminAudit(req, {
        admin: result.admin,
        action: ADMIN_AUDIT_ACTIONS.LOGIN,
        resource: "admin",
        resourceId: result.admin.id,
        description: result.error,
        result: "failure",
      });
    }
    throw ApiError.badRequest(result.error);
  }

  await recordAdminAudit(req, {
    admin: result.admin,
    action: ADMIN_AUDIT_ACTIONS.LOGIN,
    resource: "admin",
    resourceId: result.admin.id,
    description: result.admin.status === "INVITED" ? "Accepted invite and signed in" : "Signed in with magic link",
    result: "success",
  });

  return { sessionToken: result.sessionToken };
});
