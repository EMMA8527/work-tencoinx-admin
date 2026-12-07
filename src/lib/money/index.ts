/** Monetary helpers using minor units (integer) for authoritative math. */

export type CurrencyCode = "NGN" | "USD" | "GHS" | "ZAR" | "KES" | "RWF";
export type AssetCurrency = CurrencyCode | "USDT" | "USDC" | "BTC" | "ETH";

const PRECISION: Record<CurrencyCode, number> = {
  NGN: 2,
  USD: 2,
  GHS: 2,
  ZAR: 2,
  KES: 2,
  RWF: 0,
};

const ASSET_PRECISION: Record<string, number> = {
  ...PRECISION,
  USDT: 2,
  USDC: 2,
  BTC: 8,
  ETH: 8,
};

export function currencyPrecision(currency: CurrencyCode): number {
  return PRECISION[currency] ?? 2;
}

export function toMinorUnits(amount: number | string, currency: CurrencyCode): number {
  const precision = currencyPrecision(currency);
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(value)) {
    throw new Error(`Invalid monetary amount: ${amount}`);
  }
  return Math.round(value * 10 ** precision);
}

export function fromMinorUnits(minor: number, currency: CurrencyCode): number {
  const precision = currencyPrecision(currency);
  return minor / 10 ** precision;
}

export function formatMoney(
  minor: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; showCode?: boolean },
): string {
  const amount = fromMinorUnits(minor, currency);
  const precision = currencyPrecision(currency);

  if (options?.compact) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? "-" : "";
    const prefix = currency === "NGN" ? "₦" : currency === "USD" ? "$" : `${currency} `;
    if (abs >= 1_000_000) {
      return `${sign}${prefix}${(abs / 1_000_000).toFixed(1)}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${prefix}${(abs / 1_000).toFixed(1)}K`;
    }
    return `${sign}${prefix}${abs.toFixed(precision)}`;
  }

  const formatted = new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(amount);

  return options?.showCode ? `${formatted} ${currency}` : formatted;
}

export function calculateFee(params: {
  amountMinor: number;
  fixedFeeMinor: number;
  percentageBps: number;
  minFeeMinor?: number;
  maxFeeMinor?: number | null;
}): number {
  const percentagePart = Math.round((params.amountMinor * params.percentageBps) / 10_000);
  let fee = params.fixedFeeMinor + percentagePart;
  if (params.minFeeMinor != null) fee = Math.max(fee, params.minFeeMinor);
  if (params.maxFeeMinor != null) fee = Math.min(fee, params.maxFeeMinor);
  return Math.max(0, fee);
}

export function assertSameCurrency(a: CurrencyCode, b: CurrencyCode): void {
  if (a !== b) {
    throw new Error(`Currency mismatch: ${a} vs ${b}. Never mix currencies.`);
  }
}

/** Format fiat or crypto amounts stored in minor units (cents / satoshis / 1e8). */
export function formatAssetAmount(
  minor: number,
  currency: string,
  options?: { compact?: boolean; showCode?: boolean },
): string {
  if (currency in PRECISION) {
    return formatMoney(minor, currency as CurrencyCode, options);
  }
  const precision = ASSET_PRECISION[currency] ?? 2;
  const amount = minor / 10 ** precision;
  if (options?.compact) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? "-" : "";
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M ${currency}`;
    if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(1)}K ${currency}`;
    return `${sign}${abs.toFixed(Math.min(precision, 4))} ${currency}`;
  }
  const formatted = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: Math.min(precision, 8),
    maximumFractionDigits: Math.min(precision, 8),
  }).format(amount);
  return options?.showCode === false ? formatted : `${formatted} ${currency}`;
}
