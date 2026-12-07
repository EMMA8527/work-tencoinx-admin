import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { getReport } from "@/lib/services/reports";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.CUSTOMERS_VIEW,
    query: z.object({ days: z.coerce.number().refine((d) => [7, 30, 90].includes(d)).catch(30) }),
  },
  async ({ query }) => getReport(query.days),
);
