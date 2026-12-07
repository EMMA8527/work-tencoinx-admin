import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { searchCustomersAndTransactions } from "@/lib/services/search";

export const GET = apiHandler(
  { permission: API_PERMISSION.CUSTOMERS_VIEW, query: z.object({ q: z.string().trim().catch("") }) },
  async ({ query }) => searchCustomersAndTransactions(query.q),
);
