import { PageHeader } from "@/components/shared/page-header";
import { DetailGrid } from "@/components/shared/detail-grid";
import { StatusBadge } from "@/components/shared/status-badge";
import { Pagination } from "@/components/shared/pagination";
import { AdminAuditTable } from "@/components/audit/admin-audit-table";
import { PermissionList } from "@/components/team/permission-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth/session";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listAdminAuditLogs } from "@/lib/services/audit-logs";
import { formatDateTime } from "@/lib/format";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; pageSize?: string }>;
}) {
  const admin = await requireAdmin();
  const { page, pageSize } = await searchParams;
  const activity = await loadPageData<ApiData<typeof listAdminAuditLogs>>("/auth/me/activity", { page, pageSize });

  return (
    <div className="space-y-5">
      <PageHeader title={admin.name} description="Your administrator profile, role permissions and activity." />
      <div className="grid gap-4 xl:grid-cols-2">
        <DetailGrid
          title="Profile"
          items={[
            { label: "Name", value: admin.name },
            { label: "Email", value: admin.email },
            { label: "Role", value: admin.roleName },
            { label: "Status", value: <StatusBadge status="active" /> },
            { label: "Last sign-in", value: formatDateTime(admin.lastLoginAt) },
            { label: "Member since", value: formatDateTime(admin.createdAt) },
          ]}
        />
        <Card>
          <CardHeader>
            <CardTitle>{admin.roleName} permissions</CardTitle>
          </CardHeader>
          <CardContent>
            <PermissionList permissions={admin.permissions} />
          </CardContent>
        </Card>
      </div>
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Your activity</h2>
        <AdminAuditTable rows={activity.items} showAdmin={false} />
        <Pagination
          page={activity.page}
          pageSize={activity.pageSize}
          total={activity.total}
          basePath="/admin/profile"
          noun="events"
        />
      </section>
    </div>
  );
}
