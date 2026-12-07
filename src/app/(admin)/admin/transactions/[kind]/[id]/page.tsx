import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, UserRound } from "lucide-react";
import { StatusPill } from "@/components/design/primitives";
import { TypeIcon } from "@/components/transactions/transactions-desk";
import { signedAmount, txDirection, txTypeLabel, type TxDirection } from "@/components/transactions/tx-rows";
import styles from "@/components/design/design.module.css";
import txStyles from "@/components/transactions/transactions.module.css";
import { statusMeta } from "@/components/shared/status-badge";
import { requirePermission } from "@/lib/auth/session";
import { formatAmount, formatCrypto, formatDateTime, toStatusKey } from "@/lib/format";
import { isObjectId } from "@/lib/ids";
import { loadPageData } from "@/lib/api/page";
import type { ApiData } from "@/lib/api/types";
import type { getCryptoTransaction, getFiatTransaction, getTradeTransaction } from "@/lib/services/transactions";
import { isTransactionKind, type TransactionKind } from "@/lib/domain";
import { API_PERMISSION } from "@/lib/permissions";
import { formatUserName } from "@/lib/user-name";

type FiatDetail = NonNullable<ApiData<typeof getFiatTransaction>>;
type CryptoDetail = NonNullable<ApiData<typeof getCryptoTransaction>>;
type TradeDetail = NonNullable<ApiData<typeof getTradeTransaction>>;

type Item = { label: string; value: React.ReactNode };

type Detail = {
  reference: string;
  customer: { id: string; firstName: string; lastName: string; otherName: string | null; email: string };
  status: string;
  typeLabel: string;
  direction: TxDirection;
  amount: string;
  amountSub: string | null;
  createdAt: string;
  completedAt: string | null;
  summary: Item[];
  details: Item[];
  json: { title: string; value: unknown }[];
};

const KIND_LABELS: Record<TransactionKind, string> = {
  fiat: "Fiat transaction",
  crypto: "Crypto transaction",
  trade: "Crypto trade",
};

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }>;
}) {
  await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const { kind, id } = await params;
  if (!isTransactionKind(kind) || !isObjectId(id)) notFound();

  const detail = await loadDetail(kind, id);
  const failed = ["failed", "failure", "rejected", "cancelled"].includes(detail.status);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Link href={`/admin/transactions?type=${kind}`} className={styles.backBtn} aria-label="Back to transactions">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1>{detail.reference}</h1>
            <p className={styles.crumbs}>
              <Link href={`/admin/transactions?type=${kind}`}>Transactions</Link> › {KIND_LABELS[kind]}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <Link href={`/admin/customers/${detail.customer.id}`} className={styles.btnOutline}>
            <UserRound className="h-3.5 w-3.5" /> View customer
          </Link>
        </div>
      </div>

      <section className={txStyles.hero}>
        <div className={txStyles.heroAmount}>
          <TypeIcon direction={detail.direction} />
          <div>
            <p className={`${txStyles.sideAmount} ${txStyles.amount}`} data-direction={detail.direction}>
              {signedAmount(detail.amount, detail.direction)}
            </p>
            <p className={txStyles.sideSub}>
              {detail.typeLabel}
              {detail.amountSub ? ` · ${detail.amountSub}` : ""}
            </p>
          </div>
        </div>
        <Link href={`/admin/customers/${detail.customer.id}`} className={styles.userCell}>
          <div style={{ textAlign: "right" }}>
            <strong>{formatUserName(detail.customer)}</strong>
            <span className={styles.sub}>{detail.customer.email}</span>
          </div>
        </Link>
        <StatusPill status={detail.status} />
      </section>

      <div className={styles.grid2}>
        <Panel title="Summary" items={detail.summary} />
        <Panel title="Details" items={detail.details} />
      </div>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h3>Status timeline</h3>
        </div>
        <div className={txStyles.timeline}>
          <div className={txStyles.tlItem}>
            <span className={txStyles.tlDot} data-state="done">
              <Check className="h-2.5 w-2.5 text-white" style={{ margin: 1 }} />
            </span>
            <div>
              <strong>Created</strong>
              <em>{formatDateTime(detail.createdAt)}</em>
            </div>
          </div>
          <div className={txStyles.tlItem}>
            <span className={txStyles.tlDot} data-state={detail.completedAt ? "done" : failed ? "failed" : "pending"}>
              {detail.completedAt ? <Check className="h-2.5 w-2.5 text-white" style={{ margin: 1 }} /> : null}
            </span>
            <div>
              <strong>{detail.completedAt ? "Completed" : statusMeta(detail.status).label}</strong>
              <em>
                {detail.completedAt
                  ? formatDateTime(detail.completedAt)
                  : failed
                    ? "Not completed"
                    : "Awaiting completion"}
              </em>
            </div>
          </div>
        </div>
      </section>

      {detail.json
        .filter((block) => block.value !== null && block.value !== undefined)
        .map((block) => (
          <section key={block.title} className={styles.panel}>
            <div className={styles.panelHead}>
              <h3>{block.title}</h3>
            </div>
            <pre className={txStyles.json}>{JSON.stringify(block.value, null, 2)}</pre>
          </section>
        ))}
    </div>
  );
}

function Panel({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHead}>
        <h3>{title}</h3>
      </div>
      <div className={styles.rows}>
        {items.map((item) => (
          <div key={item.label} className={styles.row}>
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const breakAll = (value: string | null | undefined) => <span className={styles.code}>{value || "—"}</span>;

async function loadDetail(kind: TransactionKind, id: string): Promise<Detail> {
  const path = `/transactions/${kind}/${id}`;
  if (kind === "fiat") {
    const t = await loadPageData<FiatDetail>(path);
    return {
      reference: t.reference,
      customer: t.user,
      status: toStatusKey(t.status),
      typeLabel: txTypeLabel(t.type),
      direction: txDirection(t.type),
      amount: formatAmount(t.amount, t.currency),
      amountSub: null,
      createdAt: t.createdAt,
      completedAt: t.updateAt,
      summary: [
        { label: "Type", value: t.type },
        { label: "Status", value: <StatusPill status={toStatusKey(t.status)} /> },
        { label: "Amount", value: formatAmount(t.amount, t.currency) },
        { label: "Fee", value: formatAmount(t.fee, t.currency) },
        { label: "Total", value: formatAmount(t.totalAmount, t.currency) },
        { label: "Method", value: t.method },
        { label: "Created", value: formatDateTime(t.createdAt) },
        { label: "Completed", value: formatDateTime(t.updateAt) },
      ],
      details: [
        { label: "Provider", value: t.provider },
        { label: "Provider transaction ID", value: breakAll(t.providerTransactionId) },
        { label: "Provider reference", value: breakAll(t.providerReference) },
        { label: "Processor response", value: t.processorResponse || "—" },
        { label: "Counterparty", value: t.counterpartyLabel || "—" },
        { label: "Narration", value: t.narration || t.description || "—" },
        {
          label: "Payout account",
          value: t.payoutAccount ? `${t.payoutAccount.bankName} · ${t.payoutAccount.accountNumber}` : "—",
        },
        {
          label: "Approval",
          value: t.requiresApproval ? (t.approved ? "Approved" : "Awaiting approval") : "Not required",
        },
        { label: "App fee", value: formatAmount(t.appFee, t.currency) },
        { label: "Merchant fee", value: formatAmount(t.merchantFee, t.currency) },
        { label: "IP address", value: t.ipAddress || "—" },
        { label: "Group ID", value: breakAll(t.transactionGroupId) },
      ],
      json: [
        { title: "Payment method", value: t.paymentMethod },
        { title: "Customer snapshot", value: t.customer },
        { title: "Metadata", value: t.metaData },
      ],
    };
  }

  if (kind === "crypto") {
    const t = await loadPageData<CryptoDetail>(path);
    return {
      reference: t.reference,
      customer: t.user,
      status: toStatusKey(t.status),
      typeLabel: txTypeLabel(t.type),
      direction: txDirection(t.type),
      amount: formatCrypto(t.amount, t.tokenSymbol),
      amountSub: `${t.blockchain} · ${t.protocol}`,
      createdAt: t.createdAt,
      completedAt: t.updatedAt,
      summary: [
        { label: "Type", value: t.type ?? "—" },
        { label: "Status", value: <StatusPill status={toStatusKey(t.status)} /> },
        { label: "Amount", value: formatCrypto(t.amount, t.tokenSymbol) },
        { label: "Total fee", value: formatCrypto(t.totalFee, t.tokenSymbol) },
        { label: "Token", value: `${t.tokenName} (${t.tokenSymbol})` },
        { label: "Network", value: `${t.blockchain} · ${t.protocol}` },
        { label: "Created", value: formatDateTime(t.createdAt) },
        { label: "Completed", value: formatDateTime(t.updatedAt) },
      ],
      details: [
        { label: "From", value: breakAll(t.fromAddress) },
        { label: "To", value: breakAll(t.toAddress) },
        { label: "Hash", value: breakAll(t.hash) },
        { label: "Confirmations", value: t.confirmation || "—" },
        { label: "Confirmed", value: t.confirmed ? formatDateTime(t.confirmedAt) : "No" },
        { label: "Network fee", value: formatCrypto(t.networkFee, t.tokenSymbol) },
        { label: "Platform fee", value: formatCrypto(t.platformFee, t.tokenSymbol) },
        { label: "Environment", value: t.environment || "—" },
        { label: "Wallet", value: breakAll(t.cryptoWallet.address) },
        { label: "Idempotency key", value: breakAll(t.idempotencyKey) },
        { label: "Note", value: t.note || "—" },
      ],
      json: [
        { title: "Provider response", value: t.transactionMetaData },
        { title: "Webhook payload", value: t.webhookMetaData },
        { title: "Metadata", value: t.metaData },
      ],
    };
  }

  const t = await loadPageData<TradeDetail>(path);
  return {
    reference: t.reference,
    customer: t.user,
    status: toStatusKey(t.status),
    typeLabel: t.type === "BUY_CRYPTO" ? "Buy crypto" : "Sell crypto",
    direction: "swap",
    amount: formatAmount(t.fiatAmount, t.fiatCurrency),
    amountSub: formatCrypto(t.cryptoAmount, t.cryptoCurrency),
    createdAt: t.createdAt,
    completedAt: t.completedAt,
    summary: [
      { label: "Type", value: t.type === "BUY_CRYPTO" ? "Buy crypto" : "Sell crypto" },
      { label: "Status", value: <StatusPill status={toStatusKey(t.status)} /> },
      { label: "Fiat amount", value: formatAmount(t.fiatAmount, t.fiatCurrency) },
      { label: "Fee", value: formatAmount(t.fee, t.fiatCurrency) },
      { label: "Crypto amount", value: formatCrypto(t.cryptoAmount, t.cryptoCurrency) },
      { label: "Network", value: t.cryptoNetwork },
      { label: "Created", value: formatDateTime(t.createdAt) },
      { label: "Completed", value: formatDateTime(t.completedAt) },
    ],
    details: [
      { label: "Rate", value: t.rate ? `${formatAmount(t.rate, t.fiatCurrency)} per USD` : "—" },
      { label: "Crypto USD price", value: t.cryptoUsdPrice ? `$${formatAmount(t.cryptoUsdPrice)}` : "—" },
      { label: "Provider", value: t.provider },
      { label: "Provider transaction ID", value: breakAll(t.reference) },
      { label: "Sequence ID", value: t.sequenceId || "—" },
      { label: "Payment method", value: t.paymentMethod || "—" },
      { label: "Wallet address", value: breakAll(t.walletAddress) },
      { label: "Settlement address", value: breakAll(t.settlementAddress) },
    ],
    json: [
      { title: "Bank info", value: t.bankInfo },
      { title: "Metadata", value: t.metaData },
    ],
  };
}
