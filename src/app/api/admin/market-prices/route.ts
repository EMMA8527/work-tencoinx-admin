import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { getMarketPriceOverview, syncMarketPrices } from "@/lib/services/market-prices";

export const GET = apiHandler(
  { permission: API_PERMISSION.SETTINGS_VIEW },
  async () => getMarketPriceOverview(),
);

export const POST = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.MARKET_PRICE_SYNC,
      resource: "market_price",
      describe: (_ctx, data) => {
        const result = data as Awaited<ReturnType<typeof syncMarketPrices>>;
        return `Synced ${result.count} ${result.quoteCurrency} market prices`;
      },
    },
  },
  async () => syncMarketPrices(),
);
