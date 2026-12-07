"use client";

import { useState } from "react";
import { AreaChart, type Point } from "./charts";
import styles from "./home-dashboard.module.css";

const RANGES = { "7D": 7, "30D": 30 } as const;
type Range = keyof typeof RANGES;

const TRANSACTIONS_COLOR = "#F4B400";
const SIGNUPS_COLOR = "#0EA5E9";

export function ActivityPanel({
  transactions,
  signups,
  titleSlot,
  footerSlot,
}: {
  transactions: Point[];
  signups: Point[];
  titleSlot: React.ReactNode;
  footerSlot: React.ReactNode;
}) {
  const [range, setRange] = useState<Range>("30D");
  const days = RANGES[range];
  const tx = transactions.slice(-days);
  const su = signups.slice(-days);
  const txTotal = tx.reduce((sum, p) => sum + p.value, 0);
  const suTotal = su.reduce((sum, p) => sum + p.value, 0);

  return (
    <>
      <div className={styles.panelHead}>
        {titleSlot}
        <div className={styles.rangeTabs}>
          {(Object.keys(RANGES) as Range[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={r === range ? styles.pillActive : styles.pillIdle}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      <p className={styles.revenueValue}>{txTotal.toLocaleString()}</p>
      <div className={styles.revenueMeta}>
        <span className={styles.muted}>
          transactions and {suTotal.toLocaleString()} new customers in the last {days} days
        </span>
      </div>
      <div className={styles.chartLegend}>
        <span>
          <span className={styles.dot} style={{ background: TRANSACTIONS_COLOR }} /> Transactions
        </span>
        <span>
          <span className={styles.dot} style={{ background: SIGNUPS_COLOR }} /> New customers
        </span>
      </div>
      <div className={styles.chartWrap}>
        <AreaChart
          series={[
            { label: "Transactions", color: TRANSACTIONS_COLOR, data: tx },
            { label: "New customers", color: SIGNUPS_COLOR, data: su },
          ]}
        />
      </div>
      {footerSlot}
    </>
  );
}
