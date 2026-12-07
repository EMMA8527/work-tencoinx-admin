import Link from "next/link";
import { ArrowLeftRight, CheckCircle2, Clock3, Filter, Search, XCircle } from "lucide-react";
import { KpiCard, Pager, percent } from "@/components/design/primitives";
import { TransactionsDesk } from "@/components/transactions/transactions-desk";
import {
  cryptoRows,
  fiatRows,
  tradeRows,
  txTypeLabel,
  type CryptoList,
  type FiatList,
  type TradeList,
  type TxStats,
} from "@/components/transactions/tx-rows";
import styles from "@/components/design/design.module.css";
import { requirePermission } from "@/lib/auth/session";
import { API_PERMISSION } from "@/lib/permissions";
import { loadPageData } from "@/lib/api/page";
import { isTransactionKind, STATUS_FILTERS, TYPE_FILTERS, type TransactionKind } from "@/lib/domain";

const KIND_LABELS: Record<TransactionKind, string> = { fiat: "Fiat", crypto: "Crypto", trade: "Trades" };

type SearchParams = { type?: string; q?: string; status?: string; txType?: string; customerId?: string; page?: string; pageSize?: string };

export default async function TransactionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requirePermission(API_PERMISSION.CUSTOMERS_VIEW);
  const sp = await searchParams;
  const kind: TransactionKind = isTransactionKind(sp.type) ? sp.type : "fiat";
  const data = await loadPageData<(FiatList | CryptoList | TradeList) & { stats: TxStats }>("/transactions", {
    ...sp,
    type: kind,
  });
  const { stats } = data;

  const rows =
    kind === "fiat"
      ? fiatRows((data as FiatList).items)
      : kind === "crypto"
        ? cryptoRows((data as CryptoList).items)
        : tradeRows((data as TradeList).items);

  const customerQuery = sp.customerId ? `&customerId=${sp.customerId}` : "";
  const kindTotal = stats.kinds[kind];
  const filtered = !!(sp.q || sp.status || sp.txType);

  return (
    <div className={styles.page}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link href="/admin">Home</Link>
        <span>›</span>
        <span>Transactions</span>
      </nav>

      <header className={styles.header}>
        <div>
          <h1>Transactions</h1>
          <p>Fiat wallet activity, on-chain crypto transfers, and crypto buy / sell trades.</p>
        </div>
        {sp.customerId ? (
          <div className={styles.headerActions}>
            <Link href={`/admin/customers/${sp.customerId}`} className={styles.btnOutline}>
              View customer
            </Link>
            <Link href={`/admin/transactions?type=${kind}`} className={styles.btnOutline}>
              Clear customer filter
            </Link>
          </div>
        ) : null}
      </header>

      <div className={styles.kpiRow}>
        <KpiCard
          label={`${KIND_LABELS[kind]} transactions`}
          value={kindTotal.toLocaleString()}
          icon={ArrowLeftRight}
          tone="blue"
          hint={sp.customerId ? "For this customer" : "All time"}
        />
        <KpiCard
          label="Completed"
          value={stats.completed.toLocaleString()}
          icon={CheckCircle2}
          tone="green"
          pct={percent(stats.completed, kindTotal)}
          hint="Settled successfully"
        />
        <KpiCard
          label="Pending / processing"
          value={stats.inProgress.toLocaleString()}
          icon={Clock3}
          tone="orange"
          pct={percent(stats.inProgress, kindTotal)}
          hint="In flight"
        />
        <KpiCard
          label="Failed / cancelled"
          value={stats.unsuccessful.toLocaleString()}
          icon={XCircle}
          tone="red"
          pct={percent(stats.unsuccessful, kindTotal)}
          hint="Did not complete"
        />
      </div>

      <div className={styles.tabs} role="tablist">
        {(["fiat", "crypto", "trade"] as const).map((k) => (
          <Link
            key={k}
            href={`/admin/transactions?type=${k}${customerQuery}`}
            className={styles.tab}
            data-active={k === kind}
            role="tab"
            aria-selected={k === kind}
          >
            {KIND_LABELS[k]}
            <span className={styles.tabCount}>{stats.kinds[k].toLocaleString()}</span>
          </Link>
        ))}
      </div>

      <form className={styles.toolbar}>
        <input type="hidden" name="type" value={kind} />
        {sp.pageSize ? <input type="hidden" name="pageSize" value={sp.pageSize} /> : null}
        {sp.customerId ? <input type="hidden" name="customerId" value={sp.customerId} /> : null}
        <div className={styles.searchWrap}>
          <Search className="h-3.5 w-3.5" />
          <input
            className={styles.search}
            name="q"
            defaultValue={sp.q}
            placeholder={kind === "crypto" ? "Search reference, hash or address..." : "Search reference..."}
          />
        </div>
        <select className={styles.select} name="status" defaultValue={sp.status || ""} aria-label="Status">
          <option value="">All statuses</option>
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s[0].toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
        <select className={styles.select} name="txType" defaultValue={sp.txType || ""} aria-label="Type">
          <option value="">All types</option>
          {TYPE_FILTERS[kind].map((t) => (
            <option key={t} value={t}>
              {txTypeLabel(t)}
            </option>
          ))}
        </select>
        <button type="submit" className={styles.filterBtn}>
          <Filter className="h-3.5 w-3.5" />
          Filter
        </button>
        {filtered ? (
          <Link href={`/admin/transactions?type=${kind}${customerQuery}`} className={styles.resetLink}>
            Reset
          </Link>
        ) : null}
      </form>

      <TransactionsDesk
        key={`${kind}-${data.page}`}
        rows={rows}
        methodLabel={kind === "fiat" ? "Method" : "Network"}
        footer={
          <Pager
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            basePath="/admin/transactions"
            query={{ type: kind, q: sp.q, status: sp.status, txType: sp.txType, customerId: sp.customerId }}
            noun="transactions"
          />
        }
      />
    </div>
  );
}
