import { z } from "zod";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { apiHandler } from "@/lib/api/handler";
import { isObjectId } from "@/lib/ids";
import { API_PERMISSION } from "@/lib/permissions";
import { ACTIVITY_TAB_VALUES } from "@/lib/domain";
import { listActivity } from "@/lib/services/activity";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.CUSTOMERS_VIEW,
    query: z.object({
      tab: z.enum(ACTIVITY_TAB_VALUES).catch("signups"),
      asset: z.enum(["fiat", "crypto"]).catch("fiat"),
      userId: z.string().refine(isObjectId).optional().catch(undefined),
      page: pageParam, pageSize: pageSizeParam,
    }),
  },
  async ({ query }) => listActivity(query),
);
