import { z } from "zod";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { listCustomers } from "@/lib/services/customers";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.CUSTOMERS_VIEW,
    query: z.object({
      q: z.string().optional(),
      status: z.string().optional(),
      kycStatus: z.string().optional(),
      page: pageParam, pageSize: pageSizeParam,
    }),
  },
  async ({ query }) => listCustomers(query),
);
