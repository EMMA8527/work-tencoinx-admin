import { PageHeader } from "@/components/shared/page-header";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/shared/filter-bar";
import { Pagination } from "@/components/shared/pagination";
import { AdminAuditTable } from "@/components/audit/admin-audit-table";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listAdminAuditLogs } from "@/lib/services/audit-logs";
import { ADMIN_AUDIT_LABELS } from "@/lib/domain";

type SearchParams = {
  q?: string;
  action?: string;
  result?: string;
  adminId?: string;
  page?: string;
  pageSize?: string;
};

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requirePermission(API_PERMISSION.TEAM_VIEW);
  const sp = await searchParams;
  const data = await loadPageData<ApiData<typeof listAdminAuditLogs>>("/audit-logs", sp);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        description="Every admin sign-in and change made in this console. Page views and other reads are not logged."
      />
      <FilterBar pageSize={sp.pageSize}>
        {sp.adminId ? <input type="hidden" name="adminId" value={sp.adminId} /> : null}
        <FilterSearch defaultValue={sp.q} placeholder="Search details, admin email or record ID..." />
        <FilterSelect
          name="action"
          defaultValue={sp.action}
          allLabel="All actions"
          options={Object.entries(ADMIN_AUDIT_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <FilterSelect
          name="result"
          defaultValue={sp.result}
          allLabel="All results"
          options={[
            { value: "success", label: "Success" },
            { value: "failure", label: "Failed" },
            { value: "denied", label: "Denied" },
          ]}
        />
      </FilterBar>
      <AdminAuditTable rows={data.items} />
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        basePath="/admin/audit-logs"
        query={{ q: sp.q, action: sp.action, result: sp.result, adminId: sp.adminId }}
        noun="events"
      />
    </div>
  );
}
