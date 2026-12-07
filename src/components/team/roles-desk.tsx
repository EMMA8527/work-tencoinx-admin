"use client";

import { useState } from "react";
import Link from "next/link";
import { ScrollText, ShieldCheck, UsersRound } from "lucide-react";
import { Pill } from "@/components/design/primitives";
import type { ApiData } from "@/lib/api/types";
import type { listRoles } from "@/lib/services/team";
import { formatDate } from "@/lib/format";
import { RESOURCE_ACTIONS } from "@/lib/permissions";
import d from "@/components/design/design.module.css";
import styles from "./team.module.css";
import { isFullAccess, PermissionMatrix, roleTone } from "./permission-matrix";

type Role = ApiData<typeof listRoles>[number];

export function RolesDesk({ roles }: { roles: Role[] }) {
  const [selectedId, setSelectedId] = useState(roles[0]?.id ?? null);
  const selected = roles.find((r) => r.id === selectedId) ?? roles[0];
  const assigned = roles.reduce((n, r) => n + r._count.admins, 0);

  return (
    <div className={d.page}>
      <section className={styles.banner}>
        <div className={styles.bannerGlow} />
        <div className={styles.bannerInner}>
          <div className={styles.bannerTitle}>
            <div className={styles.bannerIcon}>
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1>Roles & Permissions</h1>
              <p>The roles available to administrators and what each one can do. Roles are read-only here.</p>
            </div>
          </div>
          <div className={styles.bannerStats}>
            <BannerStat label="Roles" value={roles.length} />
            <BannerStat label="Admins assigned" value={assigned} />
            <BannerStat label="Full-access roles" value={roles.filter((r) => isFullAccess(r.permissions)).length} />
            <BannerStat label="Sections" value={Object.keys(RESOURCE_ACTIONS).length} />
          </div>
        </div>
      </section>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={d.tabs} role="tablist">
            <Link href="/admin/team" className={d.tab} role="tab">
              Team members
            </Link>
            <span className={d.tab} data-active="true" role="tab" aria-selected>
              Roles & permissions<span className={d.tabCount}>{roles.length}</span>
            </span>
            <Link href="/admin/audit-logs" className={d.tab} role="tab">
              Audit logs
            </Link>
          </div>

          <div className={`${d.panel} ${d.panelFlush}`}>
            {roles.length === 0 ? (
              <div className={d.empty}>No roles exist yet. Run the seed script to create the default roles.</div>
            ) : (
              <div className={styles.rolesGrid}>
                <div className={styles.roleList}>
                  <h3>Available roles</h3>
                  {roles.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={styles.roleItem}
                      data-active={selected?.id === r.id}
                      onClick={() => setSelectedId(r.id)}
                    >
                      <span>{r.name}</span>
                      <span className={styles.roleCount}>{r._count.admins}</span>
                    </button>
                  ))}
                </div>
                {selected ? (
                  <div className={styles.roleDetail}>
                    <div className={styles.detailHead}>
                      <div>
                        <h3 style={{ marginBottom: 0 }}>{selected.name}</h3>
                        <p>{selected.description || "No description"}</p>
                      </div>
                      <Pill tone={roleTone(selected.permissions)}>
                        {selected._count.admins} {selected._count.admins === 1 ? "admin" : "admins"}
                      </Pill>
                    </div>
                    <PermissionMatrix permissions={selected.permissions} />
                    <div className={styles.codes}>
                      {selected.permissions.map((p) => (
                        <code key={p}>{p}</code>
                      ))}
                    </div>
                    <p className={d.panelHint} style={{ marginTop: "0.85rem" }}>
                      Created {formatDate(selected.createdAt)}
                    </p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        <aside className={styles.side}>
          <div className={styles.sideCard}>
            <h2>How permissions work</h2>
            <p>Each role stores a list of permissions written as resource:action.</p>
            <div className={d.rows}>
              <div className={d.row}>
                <span>resource:action</span>
                <span>Grants one action</span>
              </div>
              <div className={d.row}>
                <span>resource:*</span>
                <span>Every action on a section</span>
              </div>
              <div className={d.row}>
                <span>*</span>
                <span>Full access</span>
              </div>
            </div>
            <div className={styles.securityBanner}>
              <ShieldCheck className="mb-1 h-4 w-4" />
              Holding any action on a section also grants its view permission. Permissions are enforced by the API on
              every request, not only hidden in the UI.
            </div>
          </div>

          <div className={styles.sideCard}>
            <h2>Quick actions</h2>
            <div className={styles.quickList}>
              <Link href="/admin/team">
                <span className={styles.quickIcon}>
                  <UsersRound className="h-3.5 w-3.5" />
                </span>
                View team members
              </Link>
              <Link href="/admin/audit-logs">
                <span className={styles.quickIcon}>
                  <ScrollText className="h-3.5 w-3.5" />
                </span>
                View audit logs
              </Link>
            </div>
          </div>
        </aside>
      </div>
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
