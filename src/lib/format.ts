export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-NG", { dateStyle: "medium" });
}

/** Backend amounts are decimal strings in major units (e.g. "1500.00"). */
export function formatAmount(value: string | number | null | undefined, currency?: string | null, maxDecimals = 2) {
  if (value === null || value === undefined || value === "") return "—";
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const formatted = num.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: maxDecimals });
  return currency ? `${formatted} ${currency}` : formatted;
}

export function formatCrypto(value: string | number | null | undefined, symbol?: string | null) {
  return formatAmount(value, symbol, 8);
}

export function toStatusKey(value: string | null | undefined) {
  return (value ?? "unknown").toLowerCase();
}

export function maskSecret(value: string | null | undefined) {
  if (!value) return null;
  return value.length <= 4 ? "••••" : `••••${value.slice(-4)}`;
}
