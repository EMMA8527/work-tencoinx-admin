import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline, type Point } from "./charts";
import styles from "./home-dashboard.module.css";

const ACCENTS = {
  green: { bg: "#10B981", spark: "#10B981", border: "rgba(16,185,129,0.4)", glow: "rgba(16,185,129,0.45)" },
  blue: { bg: "#0EA5E9", spark: "#0EA5E9", border: "rgba(14,165,233,0.45)", glow: "rgba(14,165,233,0.5)" },
  purple: { bg: "#8B5CF6", spark: "#A78BFA", border: "rgba(139,92,246,0.45)", glow: "rgba(139,92,246,0.5)" },
  gold: { bg: "#F4B400", spark: "#F4B400", border: "rgba(244,180,0,0.45)", glow: "rgba(244,180,0,0.5)" },
  cyan: { bg: "#06B6D4", spark: "#22D3EE", border: "rgba(6,182,212,0.45)", glow: "rgba(6,182,212,0.5)" },
  orange: { bg: "#FF6A00", spark: "#FF6A00", border: "rgba(255,106,0,0.45)", glow: "rgba(255,106,0,0.5)" },
} as const;

export function HomeKpi({
  label,
  value,
  change,
  hint,
  href,
  icon: Icon,
  accent,
  sparkData,
}: {
  label: string;
  value: string;
  /** Period-over-period change in percent; omitted when there is no comparable period. */
  change?: number | null;
  hint: string;
  href: string;
  icon: LucideIcon;
  accent: keyof typeof ACCENTS;
  sparkData?: Point[];
}) {
  const theme = ACCENTS[accent];
  const delta = change ?? null;
  const hasChange = delta !== null;

  return (
    <Link
      href={href}
      className={styles.kpi}
      style={
        {
          ["--kpi-border" as string]: theme.border,
          ["--kpi-glow" as string]: theme.glow,
        } as React.CSSProperties
      }
    >
      <div className={styles.kpiHead}>
        <span className={styles.kpiIcon} style={{ background: theme.bg }}>
          <Icon strokeWidth={2.25} />
        </span>
        <div className={styles.kpiText}>
          <p className={styles.kpiLabel}>{label}</p>
          <p className={styles.kpiValue}>{value}</p>
        </div>
      </div>
      <div className={hasChange ? styles.kpiChangeRow : cn(styles.kpiChangeRow, styles.kpiHintOnly)}>
        {delta !== null ? (
          <span className={cn(styles.kpiChange, delta < 0 && styles.kpiChangeDown)}>
            {delta < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
            {delta > 0 ? "+" : ""}
            {delta}%
          </span>
        ) : null}
        <span className={styles.kpiHint}>{hint}</span>
      </div>
      <div className={styles.kpiSpark}>
        {sparkData ? <Sparkline data={sparkData} color={theme.spark} /> : null}
      </div>
    </Link>
  );
}
