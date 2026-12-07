import { z } from "zod";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { apiHandler } from "@/lib/api/handler";
import { listAdminAuditLogs } from "@/lib/services/audit-logs";

/** The signed-in admin's own audit trail (no team permission needed). */
export const GET = apiHandler(
  { query: z.object({ page: pageParam, pageSize: pageSizeParam }) },
  async ({ admin, query }) => listAdminAuditLogs({ adminId: admin.id, ...query }),
);
