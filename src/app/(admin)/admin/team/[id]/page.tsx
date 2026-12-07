import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminAuditTable } from "@/components/audit/admin-audit-table";
import { ResendInviteButton, TeamStatusActions } from "@/components/team/status-actions";
import { PermissionMatrix, roleTone } from "@/components/team/permission-matrix";
import { DesignTabContent, DesignTabs } from "@/components/design/tabs";
import { avatarColor, DesignTable, initials, Pager, Pill, StatusPill } from "@/components/design/primitives";
import { Pagination } from "@/components/shared/pagination";
import styles from "@/components/design/design.module.css";
import teamStyles from "@/components/team/team.module.css";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getAdmin, listAdmins } from "@/lib/services/team";
import type { listAdminAuditLogs } from "@/lib/services/audit-logs";
import { formatDateTime, toStatusKey } from "@/lib/format";
import { isObjectId } from "@/lib/ids";

type AuditPage = ApiData<typeof listAdminAuditLogs>;
type SearchParams = Partial<
  Record<"tab" | `${"activity" | "history" | "invited"}${"Page" | "PageSize"}`, string>
>;

const TABS = ["activity", "history", "invited"];

export default async function TeamMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const current = await requirePermission(API_PERMISSION.TEAM_VIEW);
  const { id } = await params;
  const sp = await searchParams;
  if (!isObjectId(id)) notFound();
  const tab = sp.tab && TABS.includes(sp.tab) ? sp.tab : "activity";

  const [member, activity, history, invited] = await Promise.all([
    loadPageData<ApiData<typeof getAdmin>>(`/team/${id}`),
    loadPageData<AuditPage>("/audit-logs", { adminId: id, page: sp.activityPage, pageSize: sp.activityPageSize }),
    loadPageData<AuditPage>("/audit-logs", { resourceId: id, page: sp.historyPage, pageSize: sp.historyPageSize }),
    loadPageData<ApiData<typeof listAdmins>>("/team", {
      invitedById: id,
      page: sp.invitedPage,
      pageSize: sp.invitedPageSize,
    }),
  ]);
  const pagerQuery = (tabValue: string) => ({ ...sp, tab: tabValue });

  const isSelf = member.id === current.id;
  const targetIsSuperAdmin = member.role.permissions.includes(API_PERMISSION.ALL);
  const canManage =
    hasPermission(current.permissions, API_PERMISSION.TEAM_MANAGE) &&
    !isSelf &&
    (!targetIsSuperAdmin || current.permissions.includes(API_PERMISSION.ALL));
  const canInvite = hasPermission(current.permissions, API_PERMISSION.TEAM_INVITE) && member.status === "INVITED";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Link href="/admin/team" className={styles.backBtn} aria-label="Back to team">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1>Team Member</h1>
            <p className={styles.crumbs}>
              <Link href="/admin/team">Team</Link> › {member.name}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          {canInvite ? <ResendInviteButton id={member.id} /> : null}
          {canManage ? <TeamStatusActions id={member.id} name={member.name} status={member.status} /> : null}
        </div>
      </div>

      <section className={teamStyles.memberHero}>
        <span className={teamStyles.memberAvatar} style={{ background: avatarColor(member.id) }}>
          {initials(member.name)}
        </span>
        <div>
          <h2>
            {member.name}
            {isSelf ? <Pill tone="blue">You</Pill> : null}
          </h2>
          <p className={styles.sub} style={{ fontSize: "0.8rem" }}>
            {member.email}
          </p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          <Pill tone={roleTone(member.role.permissions)}>{member.role.name}</Pill>
          <StatusPill status={toStatusKey(member.status)} />
        </div>
      </section>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h3>Account</h3>
          </div>
          <div className={styles.rows}>
            <Row label="Status">
              <StatusPill status={toStatusKey(member.status)} />
            </Row>
            <Row label="Role">{member.role.name}</Row>
            <Row label="Last sign-in">{member.lastLoginAt ? formatDateTime(member.lastLoginAt) : "Never"}</Row>
            <Row label="Added">{formatDateTime(member.createdAt)}</Row>
            <Row label="Invited by">
              {member.invitedBy ? (
                <Link href={`/admin/team/${member.invitedBy.id}`} className={styles.link}>
                  {member.invitedBy.name}
                  <span className={styles.sub}>{member.invitedBy.email}</span>
                </Link>
              ) : (
                "—"
              )}
            </Row>
            <Row label="Admins invited">{String(member.invitedCount)}</Row>
            {member.status === "DISABLED" ? (
              <>
                <Row label="Disabled at">{formatDateTime(member.disabledAt)}</Row>
                <Row label="Disable reason">{member.disabledReason || "—"}</Row>
              </>
            ) : null}
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <div>
              <h3>{member.role.name} permissions</h3>
              {member.role.description ? <p className={styles.panelHint}>{member.role.description}</p> : null}
            </div>
          </div>
          <PermissionMatrix permissions={member.role.permissions} />
        </section>
      </div>

      <DesignTabs
        defaultValue={tab}
        syncParam="tab"
        tabs={[
          { value: "activity", label: "Activity", count: activity.total },
          { value: "history", label: "Account history", count: history.total },
          { value: "invited", label: "Invited admins", count: invited.total },
        ]}
      >
        <DesignTabContent value="activity">
          <div className={styles.stackGap}>
            <p className={styles.panelHint}>Sign-ins and changes made by {member.name}.</p>
            <AdminAuditTable rows={activity.items} showAdmin={false} />
            <Pagination
              page={activity.page}
              pageSize={activity.pageSize}
              total={activity.total}
              basePath={`/admin/team/${member.id}`}
              query={pagerQuery("activity")}
              pageParam="activityPage"
            />
          </div>
        </DesignTabContent>

        <DesignTabContent value="history">
          <div className={styles.stackGap}>
            <p className={styles.panelHint}>
              Changes other admins made to this account — invitation, resent invites, disabling and re-enabling.
            </p>
            <AdminAuditTable rows={history.items} />
            <Pagination
              page={history.page}
              pageSize={history.pageSize}
              total={history.total}
              basePath={`/admin/team/${member.id}`}
              query={pagerQuery("history")}
              pageParam="historyPage"
            />
          </div>
        </DesignTabContent>

        <DesignTabContent value="invited">
          <section className={`${styles.panel} ${styles.panelFlush}`}>
            <DesignTable
              emptyTitle={`${member.name} has not invited anyone`}
              columns={["Administrator", "Role", "Status", "Invited"]}
              rows={invited.items.map((a) => [
                <Link key="n" href={`/admin/team/${a.id}`} className={styles.userCell}>
                  <div>
                    <strong>{a.name}</strong>
                    <span className={styles.sub}>{a.email}</span>
                  </div>
                </Link>,
                a.role.name,
                <StatusPill key="s" status={toStatusKey(a.status)} />,
                formatDateTime(a.createdAt),
              ])}
            />
            <Pager
              page={invited.page}
              pageSize={invited.pageSize}
              total={invited.total}
              basePath={`/admin/team/${member.id}`}
              query={pagerQuery("invited")}
              pageParam="invitedPage"
              noun="administrators"
            />
          </section>
        </DesignTabContent>
      </DesignTabs>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.row}>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}
