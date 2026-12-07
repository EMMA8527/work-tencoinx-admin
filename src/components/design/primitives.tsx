import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight, XCircle, type LucideIcon } from "lucide-react";
import { statusMeta } from "@/components/shared/status-badge";
import { DEFAULT_PAGE_SIZE } from "@/lib/domain";
import { PageSizeSelect } from "./page-size-select";
import styles from "./design.module.css";

export type Tone = "ok" | "warn" | "danger" | "blue" | "purple" | "gold" | "muted";
export type KpiTone = "blue" | "green" | "purple" | "orange" | "red";

const VARIANT_TONES: Record<string, Tone> = {
  success: "ok",
  warning: "warn",
  danger: "danger",
  info: "blue",
  secondary: "muted",
  default: "gold",
};

export function Pill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={styles.pill} data-tone={tone}>
      {children}
    </span>
  );
}

/** Status pill using the same labels as `StatusBadge`. */
export function StatusPill({ status }: { status: string }) {
  const meta = statusMeta(status);
  return <Pill tone={VARIANT_TONES[meta.variant] ?? "muted"}>{meta.label}</Pill>;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
  pct,
  hint,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: KpiTone;
  /** Renders a progress bar when set. */
  pct?: number;
  hint?: string;
}) {
  return (
    <article className={styles.kpi}>
      <div className={styles.kpiTop}>
        <div>
          <div className={styles.kpiLabel}>{label}</div>
          <div className={styles.kpiValue}>{value}</div>
        </div>
        <span className={styles.kpiIcon} data-tone={tone}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      {pct !== undefined ? (
        <>
          <div className={styles.barTrack}>
            <div className={styles.barFill} data-tone={tone} style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
          </div>
          <div className={styles.barMeta}>
            <span>{hint}</span>
            <span>{pct}%</span>
          </div>
        </>
      ) : hint ? (
        <div className={styles.barMeta}>
          <span>{hint}</span>
        </div>
      ) : null}
    </article>
  );
}

export function percent(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

const AVATAR_COLORS = ["#1D4ED8", "#0F766E", "#7C3AED", "#B45309", "#BE123C", "#0369A1", "#4338CA"];

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function avatarColor(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function Avatar({
  name,
  seed,
  src,
  className,
}: {
  name: string;
  seed: string;
  src?: string | null;
  className?: string;
}) {
  return (
    <span className={className ?? styles.avatar} style={{ background: avatarColor(seed) }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

export function flagEmoji(countryCode: string | null | undefined) {
  if (!countryCode || !/^[a-z]{2}$/i.test(countryCode)) return "";
  return countryCode
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));
}

export function CountryName({ name, code }: { name?: string | null; code?: string | null }) {
  const label = name || code;
  if (!label) return <>—</>;
  const flag = flagEmoji(code);
  return (
    <span className={styles.nowrap}>
      {flag ? <span aria-hidden>{flag} </span> : null}
      {label}
    </span>
  );
}

export function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span className={styles.check} data-ok={ok}>
      {ok ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      {children}
    </span>
  );
}

export function DesignTable({
  columns,
  rows,
  emptyTitle,
  minWidth = 640,
}: {
  columns: string[];
  rows: React.ReactNode[][];
  emptyTitle: string;
  minWidth?: number;
}) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table} style={{ minWidth }}>
        <thead>
          <tr>
            {columns.map((label, i) => (
              <th key={i}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className={styles.empty}>{emptyTitle}</div>
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function pageWindow(current: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [...new Set([1, 2, current - 1, current, current + 1, total - 1, total])]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  pages.forEach((n, i) => {
    if (i > 0 && n - pages[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

/** `page` → `pageSize`, `fiatPage` → `fiatPageSize`. */
export function pageSizeParamFor(pageParam: string) {
  return pageParam === "page" ? "pageSize" : pageParam.replace(/Page$/, "PageSize");
}

/**
 * Server-side pagination footer. Links to `?<pageParam>=N`, keeping the other query values and the
 * current page size. `standalone` renders it outside a table card (below a `DataTable`).
 */
export function Pager({
  page,
  pageSize,
  total,
  basePath,
  query = {},
  noun = "results",
  pageParam = "page",
  standalone = false,
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  query?: Record<string, string | undefined>;
  noun?: string;
  pageParam?: string;
  standalone?: boolean;
}) {
  const sizeParam = pageSizeParamFor(pageParam);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const linkQuery = { ...query, [sizeParam]: pageSize === DEFAULT_PAGE_SIZE ? undefined : String(pageSize) };

  const href = (next: number) => {
    const params = new URLSearchParams();
    Object.entries(linkQuery).forEach(([key, value]) => {
      if (value && key !== pageParam) params.set(key, value);
    });
    params.set(pageParam, String(next));
    return `${basePath}?${params.toString()}`;
  };

  return (
    <div className={standalone ? `${styles.tokens} ${styles.pager} ${styles.pagerStandalone}` : styles.pager}>
      <span>
        Showing {from.toLocaleString()} – {to.toLocaleString()} of {total.toLocaleString()} {noun}
      </span>
      <div className={styles.pagerControls}>
        <PageSizeSelect
          value={pageSize}
          basePath={basePath}
          query={linkQuery}
          pageParam={pageParam}
          sizeParam={sizeParam}
        />
        <div className={styles.pageBtns}>
          <Link href={href(page - 1)} aria-disabled={page <= 1} className={styles.pageStep}>
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Link>
          {pageWindow(page, totalPages).map((n, i) =>
            n === "gap" ? (
              <span key={`gap-${i}`} aria-disabled="true">
                …
              </span>
            ) : (
              <Link key={n} href={href(n)} data-active={n === page} aria-current={n === page ? "page" : undefined}>
                {n}
              </Link>
            ),
          )}
          <Link href={href(page + 1)} aria-disabled={page >= totalPages} className={styles.pageStep}>
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
