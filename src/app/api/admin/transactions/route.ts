import { z } from "zod";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { listTransactions, TRANSACTION_KINDS } from "@/lib/services/transactions";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.CUSTOMERS_VIEW,
    query: z.object({
      type: z.enum(TRANSACTION_KINDS).catch("fiat"),
      q: z.string().optional(),
      status: z.string().optional(),
      txType: z.string().optional(),
      customerId: z.string().optional(),
      page: pageParam, pageSize: pageSizeParam,
    }),
  },
  async ({ query: { type, ...filters } }) => listTransactions(type, filters),
);
