import { apiHandler } from "@/lib/api/handler";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";

/** Sessions are stateless JWTs; this only records the sign-out before the caller drops the cookie. */
export const POST = apiHandler(
  {
    audit: {
      action: ADMIN_AUDIT_ACTIONS.LOGOUT,
      resource: "admin",
      resourceId: ({ admin }) => admin.id,
      describe: () => "Signed out",
    },
  },
  async () => null,
);
