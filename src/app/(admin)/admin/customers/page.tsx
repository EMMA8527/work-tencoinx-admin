import Link from "next/link";
import { Ban, Filter, Hourglass, Search, ShieldCheck, Users } from "lucide-react";
import { RowMenu } from "@/components/design/row-menu";
import { Avatar, CountryName, KpiCard, Pager, percent, StatusPill } from "@/components/design/primitives";
import styles from "@/components/design/design.module.css";
import { requirePermission } from "@/lib/auth/session";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { listCustomers } from "@/lib/services/customers";
import { formatAmount, formatDateTime, toStatusKey } from "@/lib/format";
import { API_PERMISSION } from "@/lib/permissions";
import { formatUserName } from "@/lib/user-name";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; kycStatus?: string; page?: string; pageSize?: string }>;
}) {
  await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const sp = await searchParams;
  const data = await loadPageData<ApiData<typeof listCustomers>>("/customers", sp);
  const { stats } = data;
  const filtered = !!(sp.q || sp.status || sp.kycStatus);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <span className={styles.headerIcon} aria-hidden>
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h1>Customers</h1>
            <p>Every TENCOINX customer account, with KYC status, fiat balance and activity.</p>
          </div>
        </div>
      </div>

      <div className={styles.kpiRow}>
        <KpiCard label="Total customers" value={stats.total.toLocaleString()} icon={Users} tone="blue" hint="All accounts" />
        <KpiCard
          label="Verified KYC"
          value={stats.kycVerified.toLocaleString()}
          icon={ShieldCheck}
          tone="green"
          pct={percent(stats.kycVerified, stats.total)}
          hint="Of all customers"
        />
        <KpiCard
          label="Pending KYC"
          value={stats.kycPending.toLocaleString()}
          icon={Hourglass}
          tone="purple"
          pct={percent(stats.kycPending, stats.total)}
          hint="Awaiting verification"
        />
        <KpiCard
          label="Suspended"
          value={stats.suspended.toLocaleString()}
          icon={Ban}
          tone="red"
          pct={percent(stats.suspended, stats.total)}
          hint="Includes frozen accounts"
        />
      </div>

      <form className={styles.toolbar}>
        {sp.pageSize ? <input type="hidden" name="pageSize" value={sp.pageSize} /> : null}
        <div className={styles.searchWrap}>
          <Search className="h-3.5 w-3.5" />
          <input
            className={styles.search}
            name="q"
            defaultValue={sp.q}
            placeholder="Search name, email, username, phone or UID..."
          />
        </div>
        <select className={styles.select} name="status" defaultValue={sp.status || ""} aria-label="Account status">
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="FROZEN">Frozen</option>
        </select>
        <select className={styles.select} name="kycStatus" defaultValue={sp.kycStatus || ""} aria-label="KYC status">
          <option value="">All KYC</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="FAILED">Failed</option>
        </select>
        <button type="submit" className={styles.filterBtn}>
          <Filter className="h-3.5 w-3.5" />
          Filter
        </button>
        {filtered ? (
          <Link href="/admin/customers" className={styles.resetLink}>
            Reset
          </Link>
        ) : null}
      </form>

      <div className={styles.tableCard}>
        <div className={styles.tableWrap}>
          <table className={styles.table} style={{ minWidth: 1080 }}>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Country</th>
                <th>UID</th>
                <th>KYC status</th>
                <th>Status</th>
                <th>Fiat balance</th>
                <th>Activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className={styles.empty}>No customers match these filters.</div>
                  </td>
                </tr>
              ) : (
                data.items.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/admin/customers/${c.id}`} className={styles.userCell}>
                        <Avatar name={formatUserName(c)} seed={c.id} src={c.profile?.avatar} />
                        <div>
                          <strong>{formatUserName(c)}</strong>
                          <span className={styles.tagline}>
                            {c.username ? `@${c.username}` : c.userType === "BUSINESS" ? "Business account" : "Personal account"}
                          </span>
                          <span className={styles.sub}>{c.email}</span>
                          {c.phone ? <span className={styles.sub}>{c.phone}</span> : null}
                        </div>
                      </Link>
                    </td>
                    <td>
                      <CountryName name={c.profile?.country} code={c.profile?.countryCode} />
                    </td>
                    <td>
                      <span className={styles.code}>{c.uid}</span>
                    </td>
                    <td>
                      <div className={styles.stack}>
                        <span>
                          <StatusPill status={toStatusKey(c.profile?.kycStatus)} />
                        </span>
                        <span>Level {c.profile?.kycLevel ?? 0}</span>
                      </div>
                    </td>
                    <td>
                      <StatusPill status={c.deletedAt ? "closed" : toStatusKey(c.accountStatus)} />
                    </td>
                    <td>
                      <span className={styles.mono}>{formatAmount(c.fiatBalance, c.currency)}</span>
                    </td>
                    <td>
                      <div className={styles.stack}>
                        <span>
                          Joined: <strong>{formatDateTime(c.createdAt)}</strong>
                        </span>
                        <span>
                          Last active: <strong>{formatDateTime(c.lastActiveAt)}</strong>
                        </span>
                      </div>
                    </td>
                    <td>
                      <RowMenu label={`Actions for ${formatUserName(c)}`}>
                        <Link href={`/admin/customers/${c.id}`}>View profile</Link>
                        <Link href={`/admin/transactions?type=fiat&customerId=${c.id}`}>View transactions</Link>
                        <Link href={`/admin/customer-activity?tab=all&userId=${c.id}`}>View activity</Link>
                      </RowMenu>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pager
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          basePath="/admin/customers"
          query={{ q: sp.q, status: sp.status, kycStatus: sp.kycStatus }}
          noun="customers"
        />
      </div>
    </div>
  );
}
