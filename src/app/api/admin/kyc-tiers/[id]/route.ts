import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { updateKycTier } from "@/lib/services/currencies";
import { kycTierSchema } from "@/lib/validation/currency";

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    body: kycTierSchema,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.KYC_TIER_UPDATE,
      resource: "kyc_tier",
      describe: ({ body }, data) => {
        const tier = data as Awaited<ReturnType<typeof updateKycTier>>;
        return `${tier.country} tier ${tier.level}: daily ${body.dailyLimitLocal || "unlimited"}, monthly ${body.monthlyLimitLocal || "unlimited"}`;
      },
      metadata: ({ body }) => body,
    },
  },
  async ({ params, body }) => updateKycTier(objectIdParam(params), body),
);
