import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import {
  deleteTradeableAsset,
  getTradeableAsset,
  updateTradeableAsset,
} from "@/lib/services/tradeable-assets";
import { tradeableAssetSchema } from "@/lib/validation/tradeable-asset";

export const GET = apiHandler({ permission: API_PERMISSION.SETTINGS_VIEW }, async ({ params }) =>
  getTradeableAsset(objectIdParam(params)),
);

export const PATCH = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    body: tradeableAssetSchema.partial(),
    audit: {
      action: ADMIN_AUDIT_ACTIONS.ASSET_UPDATE,
      resource: "tradeable_asset",
      describe: ({ body }) => `Updated ${Object.keys(body).join(", ")}${body.symbol ? ` (${body.symbol})` : ""}`,
      metadata: ({ body }) => body,
    },
  },
  async ({ params, body, admin }) => {
    await updateTradeableAsset(objectIdParam(params), body, admin.email);
  },
);

export const DELETE = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.ASSET_DELETE,
      resource: "tradeable_asset",
      describe: (_ctx, data) => `Deleted ${(data as { symbol: string }).symbol}`,
    },
  },
  async ({ params }) => deleteTradeableAsset(objectIdParam(params)),
);
