import Link from "next/link";
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  Bitcoin,
  CalendarDays,
  Clock3,
  Gauge,
  Globe2,
  Hourglass,
  Landmark,
  Repeat,
  ShieldCheck,
  ToggleRight,
  UserPlus,
  Users,
  UsersRound,
} from "lucide-react";
import { ActivityPanel } from "@/components/dashboard/activity-panel";
import { DismissibleAlerts } from "@/components/dashboard/dismissible-alerts";
import { HomeKpi } from "@/components/dashboard/home-kpi";
import styles from "@/components/dashboard/home-dashboard.module.css";
import { requireAdmin } from "@/lib/auth/session";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getDashboard } from "@/lib/services/dashboard";
import { formatAmount, formatCrypto, formatDateTime, toStatusKey } from "@/lib/format";
import { statusMeta } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";
import { formatUserName } from "@/lib/user-name";

type Dashboard = ApiData<typeof getDashboard>;

const TOP_COUNTRIES = 5;

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const { customers: overview, platform, team } = await loadPageData<Dashboard>("/dashboard");
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <div className={styles.shell}>
      <div className={styles.headerRow}>
        <div>
          <h1 className={styles.title}>
            Dashboard <span aria-hidden>👋</span>
          </h1>
          <p className={styles.subtitle}>
            Welcome back, <span className={styles.adminName}>{admin.name}</span>. Here&apos;s what&apos;s happening
            with <span className={styles.brandWord}>TENCOINX</span>.
          </p>
        </div>
        <div className={styles.dateChipDesktop}>
          <span className={styles.dateChip}>
            <CalendarDays className="h-4 w-4" />
            Last 30 days · {today}
          </span>
        </div>
      </div>

      {overview ? (
        <>
          <div className={styles.kpiGrid}>
            <HomeKpi
              label="Total Customers"
              value={overview.customers.toLocaleString()}
              change={overview.signups.changePct}
              hint={`${overview.signups.current.toLocaleString()} new in 30 days`}
              href="/admin/customers"
              icon={Users}
              accent="green"
              sparkData={overview.signups.series}
            />
            <HomeKpi
              label="Active Accounts"
              value={overview.activeCustomers.toLocaleString()}
              hint={`${percent(overview.activeCustomers, overview.customers)}% of customers`}
              href="/admin/customers?status=ACTIVE"
              icon={Activity}
              accent="blue"
            />
            <HomeKpi
              label="KYC Verified"
              value={overview.verified.toLocaleString()}
              hint={`${percent(overview.verified, overview.customers)}% of customers`}
              href="/admin/customers?kycStatus=VERIFIED"
              icon={ShieldCheck}
              accent="purple"
            />
            <HomeKpi
              label="Pending KYC"
              value={overview.pendingKyc.toLocaleString()}
              hint={`${overview.pendingReview.toLocaleString()} under review`}
              href="/admin/customers?kycStatus=PENDING"
              icon={Hourglass}
              accent="gold"
            />
            <HomeKpi
              label="Transactions"
              value={(overview.fiatCount + overview.cryptoCount + overview.tradeCount).toLocaleString()}
              change={overview.transactions.changePct}
              hint={`${overview.transactions.current.toLocaleString()} in 30 days`}
              href="/admin/transactions"
              icon={ArrowLeftRight}
              accent="cyan"
              sparkData={overview.transactions.series}
            />
            <HomeKpi
              label="Pending Fiat"
              value={overview.pendingFiat.toLocaleString()}
              hint="Pending or processing"
              href="/admin/transactions?type=fiat&status=pending"
              icon={Clock3}
              accent="orange"
            />
          </div>

          <DismissibleAlerts
            pendingKyc={overview.pendingKyc}
            pendingReview={overview.pendingReview}
            pendingFiat={overview.pendingFiat}
          />
        </>
      ) : null}

      {overview || platform || team ? (
        <div className={styles.midGrid}>
          {overview ? (
            <section className={cn(styles.panel, styles.revenuePanel)}>
              <ActivityPanel
                transactions={overview.transactions.series}
                signups={overview.signups.series}
                titleSlot={
                  <div className={styles.panelTitleRow}>
                    <span className={styles.panelIcon} style={{ background: "linear-gradient(135deg,#FF5A0A,#FFB800)" }}>
                      <Activity className="h-4 w-4" />
                    </span>
                    <h2 className={styles.panelTitle}>Platform Activity</h2>
                  </div>
                }
                footerSlot={
                  <div className={styles.profitRow}>
                    <MiniStat
                      icon={<Landmark className="h-4 w-4" />}
                      tone="rgba(14,165,233,0.16)"
                      color="#0EA5E9"
                      label="Fiat transactions"
                      value={overview.fiatCount}
                      href="/admin/transactions?type=fiat"
                    />
                    <MiniStat
                      icon={<Bitcoin className="h-4 w-4" />}
                      tone="rgba(244,180,0,0.18)"
                      color="#F4B400"
                      label="Crypto transactions"
                      value={overview.cryptoCount}
                      href="/admin/transactions?type=crypto"
                    />
                    <MiniStat
                      icon={<Repeat className="h-4 w-4" />}
                      tone="rgba(6,182,212,0.16)"
                      color="#06B6D4"
                      label="Trades"
                      value={overview.tradeCount}
                      href="/admin/transactions?type=trade"
                    />
                  </div>
                }
              />
            </section>
          ) : null}

          {platform || team ? (
            <section className={cn(styles.panel, styles.treasuryPanel)}>
              <div className={styles.panelHead}>
                <div className={styles.panelTitleRow}>
                  <span className={styles.panelIcon} style={{ background: "#10B981" }}>
                    {platform ? <Gauge className="h-4 w-4" /> : <UsersRound className="h-4 w-4" />}
                  </span>
                  <h2 className={styles.panelTitle}>{platform ? "Platform Status" : "Team"}</h2>
                </div>
                <Link href={platform ? "/admin/mobile/platform-controls" : "/admin/team"} className={styles.linkBtn}>
                  {platform ? "Platform controls" : "Manage"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {platform ? (
                <div className={styles.statusRows}>
                  <div className={styles.statusRow}>
                    <span className="font-medium">Maintenance mode</span>
                    <span className={platform.maintenanceMode ? styles.statusPending : styles.statusActive}>
                      {platform.maintenanceMode ? "On" : "Off"}
                    </span>
                  </div>
                  {platform.features.map((flag) => (
                    <div key={flag.key} className={styles.statusRow}>
                      <span>{flag.label}</span>
                      <span className={flag.enabled ? styles.statusActive : styles.statusOff}>
                        {flag.enabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className={styles.metricTrio}>
                {team ? (
                  <>
                    <MetricCell
                      icon={<UsersRound className="h-3.5 w-3.5" />}
                      color="#10B981"
                      label="Active admins"
                      value={team.active}
                    />
                    <MetricCell
                      icon={<UserPlus className="h-3.5 w-3.5" />}
                      color="#0EA5E9"
                      label="Pending invites"
                      value={team.invited}
                    />
                  </>
                ) : null}
                {platform ? (
                  <MetricCell
                    icon={<ToggleRight className="h-3.5 w-3.5" />}
                    color="#06B6D4"
                    label="Features on"
                    value={`${platform.features.filter((f) => f.enabled).length}/${platform.features.length}`}
                  />
                ) : null}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {overview || platform ? (
        <div className={styles.bottomGrid}>
          {overview ? <TopCountries countries={overview.countries} /> : null}
          {platform ? <FxRates rates={platform.rates} /> : null}
        </div>
      ) : null}

      {overview ? (
        <div className={styles.recentGrid}>
          <section className={styles.panel}>
            <PanelHead
              icon={<Landmark className="h-4 w-4" />}
              title="Latest Fiat Transactions"
              href="/admin/transactions?type=fiat"
            />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentFiat.length === 0 ? (
                    <EmptyRow colSpan={4} label="No fiat transactions yet" />
                  ) : (
                    overview.recentFiat.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <Link href={`/admin/transactions/fiat/${t.id}`} className={styles.tableLink}>
                            {t.reference}
                          </Link>
                          <span className={cn("block text-[10.5px]", styles.muted)}>{formatDateTime(t.createdAt)}</span>
                        </td>
                        <td>{formatUserName(t.user)}</td>
                        <td className="font-medium">{formatAmount(t.totalAmount, t.currency)}</td>
                        <td>
                          <TxStatus status={toStatusKey(t.status)} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className={styles.panel}>
            <PanelHead
              icon={<Repeat className="h-4 w-4" />}
              title="Latest Trades"
              href="/admin/transactions?type=trade"
            />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Customer</th>
                    <th>Crypto</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.recentTrades.length === 0 ? (
                    <EmptyRow colSpan={4} label="No trades yet" />
                  ) : (
                    overview.recentTrades.map((t) => (
                      <tr key={t.id}>
                        <td>
                          <Link href={`/admin/transactions/trade/${t.id}`} className={styles.tableLink}>
                            {t.reference}
                          </Link>
                          <span className={cn("block text-[10.5px]", styles.muted)}>{formatDateTime(t.createdAt)}</span>
                        </td>
                        <td>{formatUserName(t.user)}</td>
                        <td className="font-medium">
                          {t.type === "BUY_CRYPTO" ? "Buy" : "Sell"} {formatCrypto(t.cryptoAmount, t.cryptoCurrency)}
                        </td>
                        <td>
                          <TxStatus status={toStatusKey(t.status)} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function percent(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

function TopCountries({ countries }: { countries: NonNullable<Dashboard["customers"]>["countries"] }) {
  const top = countries.slice(0, TOP_COUNTRIES);
  const rest = countries.slice(TOP_COUNTRIES);
  const restCustomers = rest.reduce((sum, c) => sum + c.customers, 0);
  const restPct = rest.reduce((sum, c) => sum + c.pct, 0);

  return (
    <section className={cn(styles.panel, styles.countriesPanel)}>
      <PanelHead icon={<Globe2 className="h-4 w-4" />} title="Top Countries" href="/admin/customers" />
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Country</th>
              <th>Customers</th>
              <th>Share</th>
            </tr>
          </thead>
          <tbody>
            {top.length === 0 ? (
              <EmptyRow colSpan={4} label="No customer profiles yet" />
            ) : (
              top.map((c, i) => (
                <tr key={c.countryCode}>
                  <td className={styles.muted}>{i + 1}</td>
                  <td>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span className="text-base leading-none">{c.flag ?? "🏳️"}</span>
                      {c.country}
                    </span>
                  </td>
                  <td>{c.customers.toLocaleString()}</td>
                  <td className="font-medium">{c.pct}%</td>
                </tr>
              ))
            )}
            {restCustomers > 0 ? (
              <tr>
                <td className={styles.muted}>{top.length + 1}</td>
                <td>
                  <span className="inline-flex items-center gap-2 font-medium">
                    <span className="text-base leading-none">🌍</span>
                    Other ({rest.length} {rest.length === 1 ? "country" : "countries"})
                  </span>
                </td>
                <td>{restCustomers.toLocaleString()}</td>
                <td className="font-medium">{restPct}%</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FxRates({ rates }: { rates: NonNullable<Dashboard["platform"]>["rates"] }) {
  const latest = rates.reduce<string | null>((max, r) => (!max || r.syncedAt > max ? r.syncedAt : max), null);
  const format = (value: number, symbol: string | null) =>
    `${symbol ?? ""}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

  return (
    <section className={cn(styles.panel, styles.fxPanel)}>
      <PanelHead icon={<ArrowLeftRight className="h-4 w-4" />} title="FX Rates Snapshot" href="/admin/exchange-rates" />
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Currency pair</th>
              <th>Buy</th>
              <th>Sell (app rate)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rates.length === 0 ? (
              <EmptyRow colSpan={4} label="No rates synced yet" />
            ) : (
              rates.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <span className="text-[13px] leading-none">{r.flag ?? "🏳️"}</span>
                      {r.pair}
                    </span>
                  </td>
                  <td>{format(r.buy, r.symbol)}</td>
                  <td className="font-medium">{format(r.sell, r.symbol)}</td>
                  <td>
                    <span className={r.stale ? styles.statusPending : styles.statusActive}>
                      {r.stale ? "Stale" : "Fresh"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {latest ? (
        <p className={styles.footerNote}>
          Source: {rates[0]?.source ?? "—"} | Last synced: {formatDateTime(latest)}. Rates older than 24 hours are
          marked stale.
        </p>
      ) : null}
    </section>
  );
}

function PanelHead({ icon, title, href }: { icon: React.ReactNode; title: string; href: string }) {
  return (
    <div className={styles.panelHead}>
      <div className={styles.panelTitleRow}>
        <span className={styles.panelIcon} style={{ background: "linear-gradient(135deg,#FF5A0A,#FFB800)" }}>
          {icon}
        </span>
        <h2 className={styles.panelTitle}>{title}</h2>
      </div>
      <Link href={href} className={styles.linkBtn}>
        View All
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

function MiniStat({
  icon,
  tone,
  color,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  tone: string;
  color: string;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link href={href} className={styles.miniStat} style={{ color: "inherit", textDecoration: "none" }}>
      <span className={styles.miniIcon} style={{ background: tone, color }}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className={cn("text-[10.5px]", styles.muted)}>{label}</p>
        <p className="mt-1 text-[15px] font-semibold leading-none sm:text-[17px]">{value.toLocaleString()}</p>
        <p className={cn("mt-1 text-[10.5px]", styles.muted)}>All time</p>
      </div>
    </Link>
  );
}

function MetricCell({
  icon,
  color,
  label,
  value,
}: {
  icon: React.ReactNode;
  color: string;
  label: string;
  value: number | string;
}) {
  return (
    <div className={styles.metricCell}>
      <span className={styles.metricIcon} style={{ background: `${color}29`, color }}>
        {icon}
      </span>
      <p className={cn("text-[10px] uppercase tracking-wide", styles.muted)}>{label}</p>
      <p className="text-[15px] font-semibold sm:text-[16px]">
        {typeof value === "number" ? value.toLocaleString() : value}
      </p>
    </div>
  );
}

function TxStatus({ status }: { status: string }) {
  const { label, variant } = statusMeta(status);
  const className =
    variant === "success" ? styles.statusActive : variant === "danger" ? styles.statusOff : styles.statusPending;
  return <span className={className}>{label}</span>;
}

function EmptyRow({ colSpan, label }: { colSpan: number; label: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className={styles.muted} style={{ textAlign: "center", height: 64 }}>
        {label}
      </td>
    </tr>
  );
}
