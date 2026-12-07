import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { importDefaultCurrencies } from "@/lib/services/currencies";

export const POST = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.CURRENCY_IMPORT,
      resource: "fiat_currency",
      describe: (_ctx, data) => {
        const created = data as Awaited<ReturnType<typeof importDefaultCurrencies>>;
        return `Added ${created.countries} countries, ${created.kycTiers} KYC tiers, ${created.documentTypes} document types`;
      },
    },
  },
  async ({ admin }) => importDefaultCurrencies(admin.email),
);
