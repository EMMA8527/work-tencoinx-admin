import { apiHandler, objectIdParam } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { getAdmin } from "@/lib/services/team";

export const GET = apiHandler({ permission: API_PERMISSION.TEAM_VIEW }, async ({ params }) =>
  getAdmin(objectIdParam(params)),
);
