import { TeamDesk } from "@/components/team/team-desk";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listAdmins, listRoles } from "@/lib/services/team";

export default async function TeamPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; roleId?: string; status?: string; page?: string; pageSize?: string }>;
}) {
  const admin = await requirePermission(API_PERMISSION.TEAM_VIEW);
  const sp = await searchParams;
  const [admins, roles] = await Promise.all([
    loadPageData<ApiData<typeof listAdmins>>("/team", sp),
    loadPageData<ApiData<typeof listRoles>>("/team/roles"),
  ]);

  return (
    <TeamDesk
      admins={admins}
      roles={roles}
      filters={{ q: sp.q, roleId: sp.roleId, status: sp.status }}
      pageSize={sp.pageSize}
      currentAdminId={admin.id}
      canInvite={hasPermission(admin.permissions, API_PERMISSION.TEAM_INVITE)}
      canManage={hasPermission(admin.permissions, API_PERMISSION.TEAM_MANAGE)}
      isSuperAdmin={admin.permissions.includes(API_PERMISSION.ALL)}
    />
  );
}
