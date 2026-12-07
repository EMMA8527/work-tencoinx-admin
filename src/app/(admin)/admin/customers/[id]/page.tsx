import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  AtSign,
  Bitcoin,
  CheckCircle2,
  Clock3,
  Globe2,
  Landmark,
  Mail,
  Phone,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { CustomerControls } from "@/components/customers/customer-controls";
import { CopyButton } from "@/components/design/copy-button";
import { DesignTabContent, DesignTabs } from "@/components/design/tabs";
import { Avatar, Check, CountryName, DesignTable, Pager, Pill, StatusPill } from "@/components/design/primitives";
import type { CryptoList, FiatList, TradeList } from "@/components/transactions/tx-rows";
import styles from "@/components/design/design.module.css";
import profileStyles from "@/components/customers/customer-profile.module.css";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type {
  getCustomer,
  listCustomerAssets,
  listCustomerBeneficiaries,
  listCustomerDevices,
  listCustomerKycHistory,
  listCustomerPayoutAccounts,
  listCustomerVirtualAccounts,
  listCustomerWallets,
} from "@/lib/services/customers";
import type { listActivity } from "@/lib/services/activity";
import { PROFILE_FEATURES } from "@/lib/domain";
import { formatAmount, formatCrypto, formatDateTime, toStatusKey } from "@/lib/format";
import { isObjectId } from "@/lib/ids";
import { formatUserName } from "@/lib/user-name";

const ASSET_COLORS: Record<string, string> = {
  BTC: "#F7931A",
  ETH: "#627EEA",
  USDT: "#26A17B",
  USDC: "#2775CA",
  BNB: "#F3BA2F",
  SOL: "#9945FF",
  TRX: "#EF0027",
  XRP: "#23292F",
};

const TABS = ["controls", "wallets", "accounts", "beneficiaries", "transactions", "activity", "devices", "kyc-history"] as const;

/** Each table pages independently through its own `?<name>Page=` parameter. */
type SearchParams = Partial<Record<"tab" | `${PagedTable}${"Page" | "PageSize"}`, string>>;
type PagedTable =
  | "assets"
  | "wallets"
  | "virtual"
  | "payout"
  | "beneficiaries"
  | "fiat"
  | "crypto"
  | "trades"
  | "activity"
  | "devices"
  | "kycHistory";

type TxPage<K> = { items: K[]; total: number; page: number; pageSize: number };

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const admin = await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const { id } = await params;
  const sp = await searchParams;
  if (!isObjectId(id)) notFound();
  const tab = TABS.find((t) => t === sp.tab) ?? "controls";

  const base = `/customers/${id}`;
  const [data, assets, wallets, virtualAccounts, payoutAccounts, beneficiaries, devices, kycHistory, fiat, crypto, trades, activity] =
    await Promise.all([
      loadPageData<ApiData<typeof getCustomer>>(base),
      loadPageData<ApiData<typeof listCustomerAssets>>(`${base}/assets`, { page: sp.assetsPage, pageSize: sp.assetsPageSize }),
      loadPageData<ApiData<typeof listCustomerWallets>>(`${base}/wallets`, { page: sp.walletsPage, pageSize: sp.walletsPageSize }),
      loadPageData<ApiData<typeof listCustomerVirtualAccounts>>(`${base}/virtual-accounts`, { page: sp.virtualPage, pageSize: sp.virtualPageSize }),
      loadPageData<ApiData<typeof listCustomerPayoutAccounts>>(`${base}/payout-accounts`, { page: sp.payoutPage, pageSize: sp.payoutPageSize }),
      loadPageData<ApiData<typeof listCustomerBeneficiaries>>(`${base}/beneficiaries`, { page: sp.beneficiariesPage, pageSize: sp.beneficiariesPageSize }),
      loadPageData<ApiData<typeof listCustomerDevices>>(`${base}/devices`, { page: sp.devicesPage, pageSize: sp.devicesPageSize }),
      loadPageData<ApiData<typeof listCustomerKycHistory>>(`${base}/kyc-history`, { page: sp.kycHistoryPage, pageSize: sp.kycHistoryPageSize }),
      loadPageData<TxPage<FiatList["items"][number]>>("/transactions", { type: "fiat", customerId: id, page: sp.fiatPage, pageSize: sp.fiatPageSize }),
      loadPageData<TxPage<CryptoList["items"][number]>>("/transactions", {
        type: "crypto",
        customerId: id,
        page: sp.cryptoPage,
        pageSize: sp.cryptoPageSize,
      }),
      loadPageData<TxPage<TradeList["items"][number]>>("/transactions", {
        type: "trade",
        customerId: id,
        page: sp.tradesPage,
        pageSize: sp.tradesPageSize,
      }),
      loadPageData<ApiData<typeof listActivity>>("/activity", { tab: "all", userId: id, page: sp.activityPage, pageSize: sp.activityPageSize }),
    ]);

  const { user, currency, fiatBalance, kyc, tokenCount } = data;
  const counts = user._count;
  const profile = user.profile;
  const canManage = hasPermission(admin.permissions, API_PERMISSION.CUSTOMERS_MANAGE);
  const canViewSettings = hasPermission(admin.permissions, API_PERMISSION.SETTINGS_VIEW);
  const tier = kyc.current;
  const kycStatus = toStatusKey(profile?.kycStatus);

  const pager = (
    name: PagedTable,
    tabValue: (typeof TABS)[number],
    list: { page: number; pageSize: number; total: number },
    noun: string,
  ) => (
    <Pager
      page={list.page}
      pageSize={list.pageSize}
      total={list.total}
      basePath={`/admin/customers/${id}`}
      query={{ ...sp, tab: tabValue }}
      pageParam={`${name}Page`}
      noun={noun}
    />
  );

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Link href="/admin/customers" className={styles.backBtn} aria-label="Back to customers">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1>Customer Profile</h1>
            <p className={styles.crumbs}>
              <Link href="/admin/customers">Customers</Link> › {formatUserName(user)}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Link href={`/admin/transactions?type=fiat&customerId=${user.id}`} className={styles.btnOutline}>
            <ArrowLeftRight className="h-3.5 w-3.5" /> Transactions
          </Link>
          <Link href={`/admin/customer-activity?tab=all&userId=${user.id}`} className={styles.btnOutline}>
            <Clock3 className="h-3.5 w-3.5" /> Activity
          </Link>
        </div>
      </div>

      <section className={profileStyles.hero}>
        <div className={profileStyles.avatarWrap}>
          <Avatar name={formatUserName(user)} seed={user.id} src={profile?.avatar} className={profileStyles.avatar} />
          {kycStatus === "verified" ? (
            <span className={profileStyles.verifiedPill}>
              <CheckCircle2 className="h-3 w-3" /> Verified
            </span>
          ) : null}
        </div>

        <div className={profileStyles.heroMain}>
          <h2>
            {formatUserName(user)}
            <StatusPill status={user.deletedAt ? "closed" : toStatusKey(user.accountStatus)} />
          </h2>
          <div className={profileStyles.uidRow}>
            UID: <span className={styles.mono}>{user.uid}</span>
            <CopyButton value={user.uid} label="UID" />
          </div>
          <div className={profileStyles.metaGrid}>
            <div className={profileStyles.metaItem}>
              <Mail className="h-3.5 w-3.5" />
              <span>Email</span> {user.email}
            </div>
            <div className={profileStyles.metaItem}>
              <Phone className="h-3.5 w-3.5" />
              <span>Phone</span> {user.phone || "—"}
            </div>
            <div className={profileStyles.metaItem}>
              <AtSign className="h-3.5 w-3.5" />
              <span>Username</span> {user.username ? `@${user.username}` : "—"}
            </div>
          </div>
        </div>

        <div className={profileStyles.heroSide}>
          <div className={profileStyles.sideRow}>
            <span>
              <Globe2 className="h-3 w-3" /> Country
            </span>
            <strong>
              <CountryName name={profile?.country} code={profile?.countryCode} />
            </strong>
          </div>
          <div className={profileStyles.sideRow}>
            <span>
              <UserRound className="h-3 w-3" /> Account type
            </span>
            <strong>{user.userType === "BUSINESS" ? "Business" : "Personal"}</strong>
          </div>
          <div className={profileStyles.sideRow}>
            <span>
              <Clock3 className="h-3 w-3" /> Customer since
            </span>
            <strong>{formatDateTime(user.createdAt)}</strong>
          </div>
          <div className={profileStyles.sideRow}>
            <span>
              <Clock3 className="h-3 w-3" /> Last active
            </span>
            <strong>{formatDateTime(user.lastActiveAt)}</strong>
          </div>
        </div>
      </section>

      <div className={profileStyles.balanceGrid}>
        <BalanceCard
          tone="fiat"
          icon={<Landmark className="h-4 w-4" />}
          label="Fiat balance"
          value={formatAmount(fiatBalance, currency)}
          sub={`${currency} wallet`}
        />
        <BalanceCard
          tone="crypto"
          icon={<Bitcoin className="h-4 w-4" />}
          label="Crypto assets"
          value={String(tokenCount)}
          sub={`Across ${counts.cryptoWallets} ${counts.cryptoWallets === 1 ? "wallet" : "wallets"}`}
        />
        <BalanceCard
          tone="accounts"
          icon={<Wallet className="h-4 w-4" />}
          label="Virtual accounts"
          value={String(counts.virtualAccounts)}
          sub={`${counts.payoutAccounts} payout ${counts.payoutAccounts === 1 ? "account" : "accounts"}`}
        />
        <BalanceCard
          tone="people"
          icon={<Users className="h-4 w-4" />}
          label="Beneficiaries"
          value={String(counts.beneficiaries)}
          sub="Saved recipients"
        />
      </div>

      <div className={styles.grid2}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h3>KYC & limits</h3>
            <StatusPill status={kycStatus} />
          </div>
          <div className={styles.rows}>
            <Row label="KYC level">{String(profile?.kycLevel ?? 0)}</Row>
            <Row label="KYC tier">
              {tier ? (
                canViewSettings && kyc.configId ? (
                  <Link href={`/admin/exchange-rates/${kyc.configId}`} className={styles.link}>
                    Tier {tier.level} · {tier.title}
                  </Link>
                ) : (
                  `Tier ${tier.level} · ${tier.title}`
                )
              ) : (
                "None"
              )}
            </Row>
            <Row label="Daily limit">{tier ? formatTierLimit(tier.dailyLimitLocal, currency) : "—"}</Row>
            <Row label="Monthly limit">{tier ? formatTierLimit(tier.monthlyLimitLocal, currency) : "—"}</Row>
            <Row label="Tier requirements">{tier?.requirements.length ? tier.requirements.join(", ") : "—"}</Row>
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <h3>Verification</h3>
            {profile?.isUnderReview ? <Pill tone="warn">Under review</Pill> : null}
          </div>
          <div className={styles.rows}>
            <Row label="Phone verified">
              <Check ok={!!profile?.phoneVerified}>{profile?.phoneVerified ? "Yes" : "No"}</Check>
            </Row>
            <Row label="Identity verified">
              <Check ok={!!profile?.identityVerified}>{profile?.identityVerified ? "Yes" : "No"}</Check>
            </Row>
            <Row label="ID type">{profile?.identityType || "—"}</Row>
            <Row label="Verified name">{profile?.identityVerifiedName || "—"}</Row>
            <Row label="Verified at">{formatDateTime(profile?.identityVerifiedAt)}</Row>
            <Row label="Under review">{profile?.isUnderReview ? "Yes" : "No"}</Row>
          </div>
        </section>
      </div>

      <DesignTabs
        defaultValue={tab}
        syncParam="tab"
        tabs={[
          { value: "controls", label: "Account controls" },
          { value: "wallets", label: "Balances & wallets" },
          { value: "accounts", label: "Accounts" },
          { value: "beneficiaries", label: "Beneficiaries", count: counts.beneficiaries },
          { value: "transactions", label: "Transactions", count: fiat.total + crypto.total + trades.total },
          { value: "activity", label: "Activity", count: activity.total },
          { value: "devices", label: "Devices", count: counts.devices },
          { value: "kyc-history", label: "KYC history", count: kycHistory.total },
        ]}
      >
        <DesignTabContent value="controls">
          <section className={`${styles.panel} ${styles.panelFlush}`}>
            <CustomerControls
              customerId={user.id}
              accountStatus={user.accountStatus}
              canManage={canManage && !!profile}
              features={PROFILE_FEATURES.map((f) => ({ ...f, enabled: profile?.[f.key] !== false }))}
              kycLevel={profile?.kycLevel ?? 0}
              kycTiers={kyc.tiers.map((t) => ({ level: t.level, title: t.title }))}
            />
          </section>
        </DesignTabContent>

        <DesignTabContent value="wallets">
          <div className={styles.stackGap}>
            <Section title="Crypto balances">
              <DesignTable
                emptyTitle="No crypto assets"
                columns={["Token", "Network", "Balance", "Updated"]}
                rows={assets.items.map((a) => [
                  <div key="t" className={styles.userCell}>
                    <span
                      className={profileStyles.assetIcon}
                      style={{ background: ASSET_COLORS[a.tokenSymbol.toUpperCase()] ?? "#1D4ED8" }}
                    >
                      {a.tokenSymbol.slice(0, 4)}
                    </span>
                    <div>
                      <strong>{a.tokenSymbol}</strong>
                      <span className={styles.sub}>{a.tokenName}</span>
                    </div>
                  </div>,
                  a.chain,
                  <span key="b" className={styles.mono}>{formatCrypto(a.balance, a.tokenSymbol)}</span>,
                  formatDateTime(a.updatedAt ?? a.createdAt),
                ])}
              />
              {pager("assets", "wallets", assets, "assets")}
            </Section>
            <Section title="Crypto wallets">
              <DesignTable
                emptyTitle="No crypto wallets"
                columns={["Network", "Address", "Created"]}
                rows={wallets.items.map((w) => [
                  `${w.chain} · ${w.protocol}`,
                  <span key="a" className={styles.code}>{w.address}</span>,
                  formatDateTime(w.createdAt),
                ])}
              />
              {pager("wallets", "wallets", wallets, "wallets")}
            </Section>
          </div>
        </DesignTabContent>

        <DesignTabContent value="accounts">
          <div className={styles.stackGap}>
            <Section title="Virtual accounts">
              <DesignTable
                emptyTitle="No virtual accounts"
                columns={["Bank", "Account", "Currency", "Status", "Created"]}
                rows={virtualAccounts.items.map((v) => [
                  v.bankName || v.provider || "—",
                  <div key="n">
                    <span className={styles.mono}>{v.accountNumber}</span>
                    <span className={styles.sub}>{v.accountName || ""}</span>
                  </div>,
                  v.currencyCode,
                  <StatusPill key="s" status={toStatusKey(v.status)} />,
                  formatDateTime(v.createdAt),
                ])}
              />
              {pager("virtual", "accounts", virtualAccounts, "accounts")}
            </Section>
            <Section title="Payout accounts">
              <DesignTable
                emptyTitle="No payout accounts"
                columns={["Bank / network", "Account", "Method", "Added"]}
                rows={payoutAccounts.items.map((p) => [
                  p.bankName,
                  <div key="n">
                    <span className={styles.mono}>{p.accountNumber}</span>
                    <span className={styles.sub}>{p.accountName}</span>
                  </div>,
                  <span key="m" className="capitalize">{p.methodType.replaceAll("_", " ").toLowerCase()}</span>,
                  formatDateTime(p.createdAt),
                ])}
              />
              {pager("payout", "accounts", payoutAccounts, "accounts")}
            </Section>
          </div>
        </DesignTabContent>

        <DesignTabContent value="beneficiaries">
          <Section title="Saved beneficiaries">
            <DesignTable
              emptyTitle="No saved beneficiaries"
              minWidth={760}
              columns={["Beneficiary", "Type", "Details", "Currency", "Verified", "Added"]}
              rows={beneficiaries.items.map((b) => [
                <div key="n">
                  <strong className={styles.mono}>
                    {b.nickname || b.accountName || (b.tcxUser ? formatUserName(b.tcxUser) : null) || b.tcxUsername || "—"}
                  </strong>
                  {b.nickname && b.accountName ? <span className={styles.sub}>{b.accountName}</span> : null}
                </div>,
                BENEFICIARY_TYPE_LABELS[b.beneficiaryType] ?? b.beneficiaryType,
                <BeneficiaryDetails key="d" beneficiary={b} />,
                [b.currencyCode, b.countryCode].filter(Boolean).join(" · ") || "—",
                <Check key="v" ok={b.isVerified}>{b.isVerified ? "Yes" : "No"}</Check>,
                formatDateTime(b.createdAt),
              ])}
            />
            {pager("beneficiaries", "beneficiaries", beneficiaries, "beneficiaries")}
          </Section>
        </DesignTabContent>

        <DesignTabContent value="transactions">
          <div className={styles.stackGap}>
            <Section
              title="Fiat transactions"
              action={<ViewAll href={`/admin/transactions?type=fiat&customerId=${user.id}`} />}
            >
              <DesignTable
                emptyTitle="No fiat transactions"
                columns={["Reference", "Type", "Amount", "Status", "Date"]}
                rows={fiat.items.map((t) => [
                  <Link key="r" href={`/admin/transactions/fiat/${t.id}`} className={styles.link}>
                    {t.reference}
                  </Link>,
                  <span key="t" className="capitalize">{t.type.replaceAll("_", " ").toLowerCase()}</span>,
                  <span key="a" className={styles.mono}>{formatAmount(t.totalAmount, t.currency)}</span>,
                  <StatusPill key="s" status={toStatusKey(t.status)} />,
                  formatDateTime(t.createdAt),
                ])}
              />
              {pager("fiat", "transactions", fiat, "transactions")}
            </Section>
            <Section
              title="Crypto transactions"
              action={<ViewAll href={`/admin/transactions?type=crypto&customerId=${user.id}`} />}
            >
              <DesignTable
                emptyTitle="No crypto transactions"
                columns={["Reference", "Type", "Amount", "Status", "Date"]}
                rows={crypto.items.map((t) => [
                  <Link key="r" href={`/admin/transactions/crypto/${t.id}`} className={styles.link}>
                    {t.reference}
                  </Link>,
                  <span key="t" className="capitalize">{(t.type ?? "—").replaceAll("_", " ").toLowerCase()}</span>,
                  <div key="a">
                    <span className={styles.mono}>{formatCrypto(t.amount, t.tokenSymbol)}</span>
                    <span className={styles.sub}>{t.blockchain}</span>
                  </div>,
                  <StatusPill key="s" status={toStatusKey(t.status)} />,
                  formatDateTime(t.createdAt),
                ])}
              />
              {pager("crypto", "transactions", crypto, "transactions")}
            </Section>
            <Section
              title="Trades"
              action={<ViewAll href={`/admin/transactions?type=trade&customerId=${user.id}`} />}
            >
              <DesignTable
                emptyTitle="No trades"
                columns={["Reference", "Type", "Fiat", "Crypto", "Status", "Date"]}
                rows={trades.items.map((t) => [
                  <Link key="r" href={`/admin/transactions/trade/${t.id}`} className={styles.link}>
                    {t.reference}
                  </Link>,
                  t.type === "BUY_CRYPTO" ? "Buy" : "Sell",
                  <span key="f" className={styles.mono}>{formatAmount(t.fiatAmount, t.fiatCurrency)}</span>,
                  <span key="c" className={styles.mono}>{formatCrypto(t.cryptoAmount, t.cryptoCurrency)}</span>,
                  <StatusPill key="s" status={toStatusKey(t.status)} />,
                  formatDateTime(t.createdAt),
                ])}
              />
              {pager("trades", "transactions", trades, "trades")}
            </Section>
          </div>
        </DesignTabContent>

        <DesignTabContent value="activity">
          <Section
            title="Activity"
            action={<ViewAll href={`/admin/customer-activity?tab=all&userId=${user.id}`} />}
          >
            <DesignTable
              emptyTitle="No activity recorded yet"
              columns={["When", "Event", "Details"]}
              rows={activity.items.map((row) => [
                <span key="w" className={styles.nowrap}>{formatDateTime(row.at)}</span>,
                <strong key="e" className={styles.mono}>{row.event}</strong>,
                row.detail || "—",
              ])}
            />
            {pager("activity", "activity", activity, "events")}
          </Section>
        </DesignTabContent>

        <DesignTabContent value="devices">
          <Section title="Devices">
            <DesignTable
              emptyTitle="No devices"
              columns={["Device", "Platform", "Current", "Last seen", "First seen"]}
              rows={devices.items.map((d) => [
                <strong key="n" className={styles.mono}>{d.deviceName || d.deviceId}</strong>,
                d.platform || "—",
                d.isCurrent ? <Pill key="c" tone="ok">Current</Pill> : "No",
                formatDateTime(d.lastSeenAt),
                formatDateTime(d.createdAt),
              ])}
            />
            {pager("devices", "devices", devices, "devices")}
          </Section>
        </DesignTabContent>

        <DesignTabContent value="kyc-history">
          <Section title="KYC verification history">
            <DesignTable
              emptyTitle="No KYC verification history"
              minWidth={1100}
              columns={["Date", "Result", "Level", "Provider", "Verification", "Provider status", "Reference", "Message"]}
              rows={kycHistory.items.map((entry) => [
                <span key="date" className={styles.nowrap}>{formatDateTime(entry.createdAt)}</span>,
                <StatusPill key="status" status={toStatusKey(entry.status)} />,
                String(entry.level),
                entry.provider,
                entry.verificationType || "—",
                entry.verificationStatus || "—",
                <span key="reference" className={styles.mono}>{entry.providerReferenceId || "—"}</span>,
                entry.message || "—",
              ])}
            />
            {pager("kycHistory", "kyc-history", kycHistory, "verification events")}
          </Section>
        </DesignTabContent>
      </DesignTabs>
    </div>
  );
}

const BENEFICIARY_TYPE_LABELS: Record<string, string> = {
  BANK: "Bank account",
  MOBILE_MONEY: "Mobile money",
  TCX_USER: "TenCoinx member",
};

type CustomerBeneficiary = ApiData<typeof listCustomerBeneficiaries>["items"][number];

function BeneficiaryDetails({ beneficiary: b }: { beneficiary: CustomerBeneficiary }) {
  if (b.beneficiaryType === "TCX_USER") {
    const username = b.tcxUser?.username ?? b.tcxUsername;
    const label = username ? `@${username}` : b.tcxUser ? formatUserName(b.tcxUser) : "—";
    return b.tcxUser ? (
      <Link href={`/admin/customers/${b.tcxUser.id}`} className={styles.link}>
        {label}
      </Link>
    ) : (
      <span>{label}</span>
    );
  }
  if (b.beneficiaryType === "MOBILE_MONEY") {
    return (
      <div>
        <span className={styles.mono}>{b.momoNumber || "—"}</span>
        <span className={styles.sub}>{b.momoProvider || ""}</span>
      </div>
    );
  }
  return (
    <div>
      <span className={styles.mono}>{b.accountNumber || "—"}</span>
      <span className={styles.sub}>{b.bankName || b.bankCode || ""}</span>
    </div>
  );
}

function formatTierLimit(value: number | null, currency: string) {
  return value ? formatAmount(value, currency) : "Unlimited";
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.row}>
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

function BalanceCard({
  tone,
  icon,
  label,
  value,
  sub,
}: {
  tone: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className={profileStyles.balanceCard}>
      <span className={profileStyles.balanceIcon} data-tone={tone}>
        {icon}
      </span>
      <div>
        <p className={profileStyles.balanceLabel}>{label}</p>
        <p className={profileStyles.balanceValue}>{value}</p>
        <p className={profileStyles.balanceSub}>{sub}</p>
      </div>
    </div>
  );
}

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className={styles.link} style={{ fontSize: "0.72rem" }}>
      View all
    </Link>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className={`${styles.panel} ${styles.panelFlush}`}>
      <div className={styles.panelHead}>
        <h3>{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}
