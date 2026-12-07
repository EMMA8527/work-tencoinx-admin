"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Check, FileText, History, MoreHorizontal, RefreshCw, UserRound } from "lucide-react";
import { avatarColor, StatusPill } from "@/components/design/primitives";
import { statusMeta } from "@/components/shared/status-badge";
import { formatDateTime } from "@/lib/format";
import d from "@/components/design/design.module.css";
import styles from "./transactions.module.css";
import { signedAmount, type TxDirection, type TxRow } from "./tx-rows";
import { formatUserName } from "@/lib/user-name";

const TERMINAL_FAILURES = ["failed", "failure", "rejected", "cancelled"];

export function TypeIcon({ direction, className }: { direction: TxDirection; className?: string }) {
  const Icon = direction === "in" ? ArrowDownLeft : direction === "out" ? ArrowUpRight : RefreshCw;
  return (
    <span className={className ?? styles.typeIcon} data-direction={direction}>
      <Icon className="h-3 w-3" />
    </span>
  );
}

function CurrencyIcon({ code }: { code: string }) {
  const symbol = code.split(" ")[0];
  return (
    <span className={styles.currencyIcon} style={{ background: avatarColor(symbol) }}>
      {symbol.slice(0, 3)}
    </span>
  );
}

export function TransactionsDesk({
  rows,
  methodLabel,
  footer,
}: {
  rows: TxRow[];
  methodLabel: string;
  footer: React.ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(rows[0]?.id ?? null);
  const selected = rows.find((r) => r.id === selectedId) ?? rows[0] ?? null;

  return (
    <div className={styles.layout}>
      <div className={d.tableCard}>
        <div className={d.tableWrap}>
          <table className={d.table} style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th>Date & time</th>
                <th>Type</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Currency</th>
                <th>Status</th>
                <th>{methodLabel}</th>
                <th>Reference</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className={d.empty}>No transactions match these filters.</div>
                  </td>
                </tr>
              ) : (
                rows.map((t) => (
                  <tr
                    key={t.id}
                    data-selected={selected?.id === t.id}
                    onClick={() => setSelectedId(t.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td className={d.nowrap}>{formatDateTime(t.createdAt)}</td>
                    <td>
                      <span className={styles.typeCell}>
                        <TypeIcon direction={t.direction} />
                        {t.typeLabel}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/customers/${t.customer.id}`}
                        className={d.userCell}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div>
                          <strong>{formatUserName(t.customer)}</strong>
                          <span className={d.sub}>{t.customer.email}</span>
                        </div>
                      </Link>
                    </td>
                    <td>
                      <span className={styles.amount} data-direction={t.direction}>
                        {signedAmount(t.amount, t.direction)}
                      </span>
                      {t.amountSub ? <span className={d.sub}>{t.amountSub}</span> : null}
                    </td>
                    <td>
                      <span className={styles.currencyCell}>
                        <CurrencyIcon code={t.currency} />
                        {t.currency}
                      </span>
                    </td>
                    <td>
                      <StatusPill status={t.status} />
                    </td>
                    <td className="capitalize">{t.method}</td>
                    <td>
                      <span className={d.code} style={{ color: "var(--d-blue)" }}>
                        {t.reference}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/transactions/${t.kind}/${t.id}`}
                        className={d.menuBtn}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Open ${t.reference}`}
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {footer}
      </div>

      <aside className={styles.side}>
        {selected ? <DetailCard tx={selected} /> : (
          <div className={styles.sideCard}>
            <div className={d.empty}>Select a transaction to inspect it.</div>
          </div>
        )}
      </aside>
    </div>
  );
}

function DetailCard({ tx }: { tx: TxRow }) {
  const failed = TERMINAL_FAILURES.includes(tx.status);
  const finalLabel = statusMeta(tx.status).label;

  return (
    <div className={styles.sideCard}>
      <div className={styles.sideHead}>
        <h2>Transaction details</h2>
        <StatusPill status={tx.status} />
      </div>
      <p className={`${styles.sideAmount} ${styles.amount}`} data-direction={tx.direction}>
        {signedAmount(tx.amount, tx.direction)}
      </p>
      <p className={styles.sideSub}>
        {tx.typeLabel}
        {tx.amountSub ? ` · ${tx.amountSub}` : ""}
      </p>

      <div className={d.rows} style={{ marginTop: "0.85rem" }}>
        <div className={d.row}>
          <span>Reference</span>
          <span>{tx.reference}</span>
        </div>
        <div className={d.row}>
          <span>Date & time</span>
          <span>{formatDateTime(tx.createdAt)}</span>
        </div>
        <div className={d.row}>
          <span>Customer</span>
          <span>{formatUserName(tx.customer)}</span>
        </div>
        {tx.details.map((item) => (
          <div key={item.label} className={d.row}>
            <span>{item.label}</span>
            <span>{item.value}</span>
          </div>
        ))}
      </div>

      <div className={`${styles.sideHead} ${styles.sectionHead}`}>
        <h2>Transaction flow</h2>
      </div>
      <div className={styles.timeline}>
        <div className={styles.tlItem}>
          <span className={styles.tlDot} data-state="done">
            <Check className="h-2.5 w-2.5 text-white" style={{ margin: 1 }} />
          </span>
          <div>
            <strong>Created</strong>
            <em>{formatDateTime(tx.createdAt)}</em>
          </div>
        </div>
        <div className={styles.tlItem}>
          <span className={styles.tlDot} data-state={tx.completedAt ? "done" : failed ? "failed" : "pending"}>
            {tx.completedAt ? <Check className="h-2.5 w-2.5 text-white" style={{ margin: 1 }} /> : null}
          </span>
          <div>
            <strong>{tx.completedAt ? "Completed" : finalLabel}</strong>
            <em>{tx.completedAt ? formatDateTime(tx.completedAt) : failed ? "Not completed" : "Awaiting completion"}</em>
          </div>
        </div>
      </div>

      <div className={`${styles.sideHead} ${styles.sectionHead}`}>
        <h2>Quick actions</h2>
      </div>
      <div className={styles.actions}>
        <Link href={`/admin/transactions/${tx.kind}/${tx.id}`} className={styles.actionLink}>
          <span className={styles.actionIcon}>
            <FileText className="h-3.5 w-3.5" />
          </span>
          View full details
          <span>{tx.kind}</span>
        </Link>
        <Link href={`/admin/customers/${tx.customer.id}`} className={styles.actionLink}>
          <span className={styles.actionIcon}>
            <UserRound className="h-3.5 w-3.5" />
          </span>
          View customer
          <span>Profile</span>
        </Link>
        <Link href={`/admin/transactions?type=${tx.kind}&customerId=${tx.customer.id}`} className={styles.actionLink}>
          <span className={styles.actionIcon}>
            <History className="h-3.5 w-3.5" />
          </span>
          Customer history
          <span>{tx.kind}</span>
        </Link>
      </div>
    </div>
  );
}
