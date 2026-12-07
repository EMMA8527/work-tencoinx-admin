import { apiHandler } from "@/lib/api/handler";
import { API_PERMISSION } from "@/lib/permissions";
import { listRoles } from "@/lib/services/team";

export const GET = apiHandler({ permission: API_PERMISSION.TEAM_VIEW }, async () => listRoles());
