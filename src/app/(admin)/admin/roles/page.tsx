import { RolesDesk } from "@/components/team/roles-desk";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listRoles } from "@/lib/services/team";

export default async function RolesPage() {
  await requirePermission(API_PERMISSION.TEAM_VIEW);
  const roles = await loadPageData<ApiData<typeof listRoles>>("/team/roles");

  return <RolesDesk roles={roles} />;
}
