import { z } from "zod";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { listAdminAuditLogs } from "@/lib/services/audit-logs";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.TEAM_VIEW,
    query: z.object({
      adminId: z.string().optional(),
      resourceId: z.string().optional(),
      action: z.string().optional(),
      result: z.enum(["success", "failure", "denied"]).optional().catch(undefined),
      q: z.string().optional(),
      page: pageParam, pageSize: pageSizeParam,
    }),
  },
  async ({ query }) => listAdminAuditLogs(query),
);
