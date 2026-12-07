import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { API_PERMISSION } from "@/lib/permissions";
import { listCurrencies } from "@/lib/services/currencies";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.SETTINGS_VIEW,
    query: z.object({ q: z.string().optional(), page: pageParam, pageSize: pageSizeParam }),
  },
  async ({ query }) => listCurrencies(query),
);
