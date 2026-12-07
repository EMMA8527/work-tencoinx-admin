import type { ApiData } from "@/lib/api/types";
import type { TransactionKind } from "@/lib/domain";
import { formatAmount, formatCrypto, toStatusKey } from "@/lib/format";
import type {
  listCryptoTransactions,
  listFiatTransactions,
  listTradeTransactions,
  listTransactions,
} from "@/lib/services/transactions";

export type FiatList = ApiData<typeof listFiatTransactions>;
export type CryptoList = ApiData<typeof listCryptoTransactions>;
export type TradeList = ApiData<typeof listTradeTransactions>;
export type TxStats = ApiData<typeof listTransactions>["stats"];

export type TxDirection = "in" | "out" | "swap";

export type TxRow = {
  id: string;
  kind: TransactionKind;
  reference: string;
  createdAt: string;
  completedAt: string | null;
  typeLabel: string;
  direction: TxDirection;
  amount: string;
  amountSub: string | null;
  currency: string;
  status: string;
  method: string;
  customer: { id: string; firstName: string; lastName: string; otherName: string | null; email: string };
  details: { label: string; value: string }[];
};

export function txTypeLabel(type: string | null | undefined) {
  if (!type) return "—";
  if (type === "BUY_CRYPTO") return "Buy";
  if (type === "SELL_CRYPTO") return "Sell";
  return type[0] + type.slice(1).toLowerCase();
}

export function txDirection(type: string | null | undefined): TxDirection {
  if (type === "DEPOSIT" || type === "RECEIVE") return "in";
  if (type === "WITHDRAW" || type === "SEND") return "out";
  return "swap";
}

export function signedAmount(amount: string, direction: TxDirection) {
  if (amount === "—") return amount;
  return direction === "in" ? `+${amount}` : direction === "out" ? `−${amount}` : amount;
}

function humanize(value: string | null | undefined) {
  if (!value) return "—";
  return value.replaceAll("_", " ").toLowerCase();
}

function shorten(value: string | null | undefined) {
  if (!value) return "—";
  return value.length > 18 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value;
}

export function fiatRows(items: FiatList["items"]): TxRow[] {
  return items.map((t) => ({
    id: t.id,
    kind: "fiat",
    reference: t.reference,
    createdAt: t.createdAt,
    completedAt: t.createdAt,
    typeLabel: txTypeLabel(t.type),
    direction: txDirection(t.type),
    amount: formatAmount(t.amount, t.currency),
    amountSub: null,
    currency: t.currency,
    status: toStatusKey(t.status),
    method: humanize(t.method),
    customer: t.user,
    details: [
      { label: "Fee", value: formatAmount(t.fee, t.currency) },
      { label: "Total", value: formatAmount(t.totalAmount, t.currency) },
      { label: "Provider", value: t.provider },
      { label: "Provider reference", value: t.providerReference || "—" },
      { label: "Counterparty", value: t.counterpartyLabel || "—" },
    ],
  }));
}

export function cryptoRows(items: CryptoList["items"]): TxRow[] {
  return items.map((t) => ({
    id: t.id,
    kind: "crypto",
    reference: t.reference,
    createdAt: t.createdAt,
    completedAt: t.createdAt,
    typeLabel: txTypeLabel(t.type),
    direction: txDirection(t.type),
    amount: formatCrypto(t.amount, t.tokenSymbol),
    amountSub: null,
    currency: t.tokenSymbol,
    status: toStatusKey(t.status),
    method: t.blockchain,
    customer: t.user,
    details: [
      { label: "Token", value: `${t.tokenName} (${t.tokenSymbol})` },
      { label: "Network", value: `${t.blockchain} · ${t.protocol}` },
      { label: "Total fee", value: formatCrypto(t.totalFee, t.tokenSymbol) },
      { label: "To", value: shorten(t.toAddress) },
      { label: "Hash", value: shorten(t.hash) },
    ],
  }));
}

export function tradeRows(items: TradeList["items"]): TxRow[] {
  return items.map((t) => ({
    id: t.id,
    kind: "trade",
    reference: t.reference,
    createdAt: t.createdAt,
    completedAt: t.completedAt,
    typeLabel: txTypeLabel(t.type),
    direction: "swap",
    amount: formatAmount(t.fiatAmount, t.fiatCurrency),
    amountSub: formatCrypto(t.cryptoAmount, t.cryptoCurrency),
    currency: `${t.fiatCurrency} / ${t.cryptoCurrency}`,
    status: toStatusKey(t.status),
    method: t.cryptoNetwork,
    customer: t.user,
    details: [
      { label: "Crypto amount", value: formatCrypto(t.cryptoAmount, t.cryptoCurrency) },
      { label: "Fee", value: formatAmount(t.fee, t.fiatCurrency) },
      { label: "Rate", value: t.rate ? formatAmount(t.rate, t.fiatCurrency) : "—" },
      { label: "Provider", value: t.provider },
    ],
  }));
}
