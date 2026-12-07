"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Filter, ScrollText, Search, ShieldCheck, UserPlus, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RowMenu } from "@/components/design/row-menu";
import { Avatar, Pager, Pill, StatusPill } from "@/components/design/primitives";
import { inviteAdminAction, resendInviteAction, setAdminEnabledAction } from "@/lib/actions/admin";
import type { ApiData } from "@/lib/api/types";
import type { listAdmins, listRoles } from "@/lib/services/team";
import { formatDate, formatDateTime, toStatusKey } from "@/lib/format";
import d from "@/components/design/design.module.css";
import styles from "./team.module.css";
import { isFullAccess, PermissionMatrix, roleTone } from "./permission-matrix";

type AdminPage = ApiData<typeof listAdmins>;
type Admin = AdminPage["items"][number];
type Role = ApiData<typeof listRoles>[number];

export function TeamDesk({
  admins,
  roles,
  filters,
  pageSize,
  currentAdminId,
  canInvite,
  canManage,
  isSuperAdmin,
}: {
  admins: AdminPage;
  roles: Role[];
  filters: { q?: string; roleId?: string; status?: string };
  pageSize?: string;
  currentAdminId: string;
  canInvite: boolean;
  canManage: boolean;
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const [statusTarget, setStatusTarget] = useState<Admin | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [inviteRoleId, setInviteRoleId] = useState(roles[0]?.id ?? "");
  const [inviting, setInviting] = useState(false);

  const { stats } = admins;
  const filtered = !!(filters.q || filters.roleId || filters.status);
  const inviteRole = roles.find((r) => r.id === inviteRoleId);

  const canChangeAccess = (a: Admin) =>
    canManage && a.id !== currentAdminId && (isSuperAdmin || !isFullAccess(a.role.permissions));

  async function invite(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setInviting(true);
    const result = await inviteAdminAction({
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      roleId: inviteRoleId,
    });
    setInviting(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(result.data.message);
    formEl.reset();
    router.refresh();
  }

  async function resend(a: Admin) {
    const result = await resendInviteAction(a.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Invite resent to ${a.email}`);
  }

  async function submitStatus() {
    if (!statusTarget) return;
    const disabling = statusTarget.status !== "DISABLED";
    setSaving(true);
    const result = await setAdminEnabledAction(statusTarget.id, !disabling, reason || undefined);
    setSaving(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(disabling ? `${statusTarget.name} has been disabled` : `${statusTarget.name} has been re-enabled`);
    setStatusTarget(null);
    setReason("");
    router.refresh();
  }

  const focusInvite = () => {
    document.getElementById("invite-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("invite-name")?.focus({ preventScroll: true });
  };

  return (
    <div className={d.page}>
      <section className={styles.banner}>
        <div className={styles.bannerGlow} />
        <div className={styles.bannerInner}>
          <div className={styles.bannerTitle}>
            <div className={styles.bannerIcon}>
              <UsersRound className="h-5 w-5" />
            </div>
            <div>
              <h1>Team</h1>
              <p>Administrators sign in with a one-time email link. Accounts are created by invitation only.</p>
            </div>
          </div>
          <div className={styles.bannerStats}>
            <BannerStat label="Administrators" value={stats.total} />
            <BannerStat label="Active" value={stats.active} />
            <BannerStat label="Pending invites" value={stats.invited} />
            <BannerStat label="Disabled" value={stats.disabled} />
          </div>
        </div>
      </section>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={d.tabs} role="tablist">
            <span className={d.tab} data-active="true" role="tab" aria-selected>
              Team members<span className={d.tabCount}>{stats.total}</span>
            </span>
            <Link href="/admin/roles" className={d.tab} role="tab">
              Roles & permissions
            </Link>
            <Link href="/admin/audit-logs" className={d.tab} role="tab">
              Audit logs
            </Link>
          </div>

          <form className={d.toolbar} key={JSON.stringify(filters)}>
            {pageSize ? <input type="hidden" name="pageSize" value={pageSize} /> : null}
            <div className={d.searchWrap}>
              <Search className="h-3.5 w-3.5" />
              <input
                className={d.search}
                name="q"
                defaultValue={filters.q}
                placeholder="Search by name, email or role"
              />
            </div>
            <select className={d.select} name="roleId" defaultValue={filters.roleId || ""} aria-label="Role">
              <option value="">All roles</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
            <select className={d.select} name="status" defaultValue={filters.status || ""} aria-label="Status">
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INVITED">Invited</option>
              <option value="DISABLED">Disabled</option>
            </select>
            <button type="submit" className={d.filterBtn}>
              <Filter className="h-3.5 w-3.5" />
              Filter
            </button>
            {filtered ? (
              <Link href="/admin/team" className={d.resetLink}>
                Reset
              </Link>
            ) : null}
            {canInvite ? (
              <button type="button" className={d.btnPrimary} style={{ marginLeft: "auto" }} onClick={focusInvite}>
                <UserPlus className="h-3.5 w-3.5" /> Invite admin
              </button>
            ) : null}
          </form>

          <div className={d.tableCard}>
            <div className={d.tableWrap}>
              <table className={d.table} style={{ minWidth: 760 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name & email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last sign-in</th>
                    <th>Added</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {admins.items.length === 0 ? (
                    <tr>
                      <td colSpan={7}>
                        <div className={d.empty}>
                          {filtered ? "No administrators match these filters." : "No administrators yet."}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    admins.items.map((a, i) => (
                      <tr key={a.id}>
                        <td className={d.mono}>{(admins.page - 1) * admins.pageSize + i + 1}</td>
                        <td>
                          <Link href={`/admin/team/${a.id}`} className={d.userCell}>
                            <Avatar name={a.name} seed={a.id} />
                            <div>
                              <strong>
                                {a.name}
                                {a.id === currentAdminId ? <span className={d.tagline}>You</span> : null}
                              </strong>
                              <span className={d.sub}>{a.email}</span>
                            </div>
                          </Link>
                        </td>
                        <td>
                          <Pill tone={roleTone(a.role.permissions)}>{a.role.name}</Pill>
                        </td>
                        <td>
                          <StatusPill status={toStatusKey(a.status)} />
                        </td>
                        <td className={d.nowrap}>{a.lastLoginAt ? formatDateTime(a.lastLoginAt) : "Never"}</td>
                        <td className={d.nowrap}>{formatDate(a.createdAt)}</td>
                        <td>
                          <RowMenu label={`Actions for ${a.name}`}>
                            <Link href={`/admin/team/${a.id}`}>View profile</Link>
                            {canInvite && a.status === "INVITED" ? (
                              <button type="button" onClick={() => void resend(a)}>
                                Resend invite
                              </button>
                            ) : null}
                            {canChangeAccess(a) ? (
                              <button
                                type="button"
                                data-tone={a.status === "DISABLED" ? "ok" : "danger"}
                                onClick={() => setStatusTarget(a)}
                              >
                                {a.status === "DISABLED" ? "Enable" : "Disable"}
                              </button>
                            ) : null}
                          </RowMenu>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <Pager
              page={admins.page}
              pageSize={admins.pageSize}
              total={admins.total}
              basePath="/admin/team"
              query={filters}
              noun="administrators"
            />
          </div>
        </div>

        <aside className={styles.side}>
          {canInvite ? (
            <div className={styles.sideCard} id="invite-panel">
              <h2>Invite administrator</h2>
              <p>They will receive a sign-in link by email. The link expires in 72 hours.</p>
              {roles.length === 0 ? (
                <p className={styles.roleHint}>No roles exist yet. Run the seed script to create the default roles.</p>
              ) : (
                <form onSubmit={invite}>
                  <div className={d.field}>
                    <label htmlFor="invite-name">Full name</label>
                    <input id="invite-name" name="name" required minLength={2} placeholder="e.g. Adaobi Okonkwo" />
                  </div>
                  <div className={d.field}>
                    <label htmlFor="invite-email">Email address</label>
                    <input id="invite-email" name="email" type="email" required placeholder="name@tencoinx.com" />
                  </div>
                  <div className={d.field}>
                    <label htmlFor="invite-role">Role</label>
                    <select
                      id="invite-role"
                      value={inviteRoleId}
                      onChange={(e) => setInviteRoleId(e.target.value)}
                      required
                    >
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                    {inviteRole?.description ? <span className={styles.roleHint}>{inviteRole.description}</span> : null}
                  </div>
                  <button type="submit" className={d.btnGold} disabled={inviting}>
                    {inviting ? "Sending invite…" : "Send invite"}
                  </button>
                </form>
              )}
              {inviteRole ? (
                <div style={{ marginTop: "1rem" }}>
                  <div className={d.field} style={{ marginBottom: "0.45rem" }}>
                    <label>Role permissions preview</label>
                  </div>
                  <PermissionMatrix permissions={inviteRole.permissions} />
                </div>
              ) : null}
            </div>
          ) : null}

          <div className={styles.sideCard}>
            <h2>Quick actions</h2>
            <div className={styles.quickList}>
              {canInvite ? (
                <button type="button" onClick={focusInvite}>
                  <span className={styles.quickIcon}>
                    <UserPlus className="h-3.5 w-3.5" />
                  </span>
                  Invite administrator
                </button>
              ) : null}
              <Link href="/admin/roles">
                <span className={styles.quickIcon}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                View roles & permissions
              </Link>
              <Link href="/admin/audit-logs">
                <span className={styles.quickIcon}>
                  <ScrollText className="h-3.5 w-3.5" />
                </span>
                View audit logs
              </Link>
            </div>
            <div className={styles.securityBanner}>
              <ShieldCheck className="mb-1 h-4 w-4" />
              Disabled administrators are signed out on their next request and cannot request sign-in links. Only a
              super admin can change another super admin&apos;s access, and nobody can change their own.
            </div>
          </div>
        </aside>
      </div>

      <Dialog open={!!statusTarget} onOpenChange={(open) => !open && setStatusTarget(null)}>
        <DialogContent className="max-w-md">
          {statusTarget ? (
            <div className={d.tokens} style={{ display: "grid", gap: "0.9rem" }}>
              <DialogHeader>
                <DialogTitle>
                  {statusTarget.status === "DISABLED" ? `Enable ${statusTarget.name}` : `Disable ${statusTarget.name}`}
                </DialogTitle>
                <DialogDescription>
                  {statusTarget.status === "DISABLED"
                    ? "They will be able to sign in again with a magic link."
                    : "Disabled administrators are signed out on their next request and cannot request sign-in links."}
                </DialogDescription>
              </DialogHeader>
              {statusTarget.status !== "DISABLED" ? (
                <div className={d.field}>
                  <label htmlFor="disable-reason">Reason (optional)</label>
                  <input id="disable-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
                </div>
              ) : null}
              <div className={d.dialogActions}>
                <button type="button" className={d.btnOutline} onClick={() => setStatusTarget(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className={statusTarget.status === "DISABLED" ? d.btnPrimary : d.btnDanger}
                  disabled={saving}
                  onClick={() => void submitStatus()}
                >
                  {saving ? "Saving…" : statusTarget.status === "DISABLED" ? "Enable administrator" : "Disable administrator"}
                </button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BannerStat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.bannerStat}>
      <p>{label}</p>
      <p>{value.toLocaleString()}</p>
    </div>
  );
}
