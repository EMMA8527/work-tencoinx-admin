import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { API_PERMISSION } from "@/lib/permissions";
import { ADMIN_AUDIT_ACTIONS } from "@/lib/domain";
import { createTradeableAsset, listTradeableAssets } from "@/lib/services/tradeable-assets";
import { tradeableAssetSchema } from "@/lib/validation/tradeable-asset";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_VIEW,
    query: z.object({ q: z.string().optional(), page: pageParam, pageSize: pageSizeParam }),
  },
  async ({ query }) => listTradeableAssets(query),
);

export const POST = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_MANAGE,
    body: tradeableAssetSchema,
    audit: {
      action: ADMIN_AUDIT_ACTIONS.ASSET_CREATE,
      resource: "tradeable_asset",
      resourceId: (_ctx, data) => (data as { id?: string } | null)?.id,
      describe: ({ body }) => `Added ${body.symbol} on ${body.blockchains.map((c) => c.displayName).join(", ") || "no networks"}`,
      metadata: ({ body }) => body,
    },
  },
  async ({ body, admin }) => createTradeableAsset(body, admin.email),
);
