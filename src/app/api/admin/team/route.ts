import { z } from "zod";
import { apiHandler } from "@/lib/api/handler";
import { pageParam, pageSizeParam } from "@/lib/api/pagination";
import { API_PERMISSION } from "@/lib/permissions";
import { listAdmins } from "@/lib/services/team";

export const GET = apiHandler(
  {
    permission: API_PERMISSION.TEAM_VIEW,
    query: z.object({
      q: z.string().optional(),
      roleId: z.string().optional(),
      status: z.string().optional(),
      invitedById: z.string().optional(),
      page: pageParam, pageSize: pageSizeParam,
    }),
  },
  async ({ query }) => listAdmins(query),
);
