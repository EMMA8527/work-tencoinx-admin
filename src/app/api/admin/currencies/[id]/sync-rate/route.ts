import { apiHandler } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { syncCurrencyRate } from "@/lib/services/currencies";
import { isCurrencyConfigId } from "@/lib/validation/currency";

export const POST = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.RATE_SYNC,
      resource: "exchange_rate",
      describe: (_ctx, data) => {
        const rate = data as Awaited<ReturnType<typeof syncCurrencyRate>>;
        return `USD → ${rate.currency}: buy ${rate.buy}, sell ${rate.sell}`;
      },
    },
  },
  async ({ params }) => {
    if (!params.id || !isCurrencyConfigId(params.id)) throw ApiError.notFound();
    return syncCurrencyRate(params.id);
  },
);
