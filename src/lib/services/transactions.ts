import type { Prisma, TransactionStatus, TransactionType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isObjectId } from "@/lib/ids";
import { ApiError } from "@/lib/api/errors";
import { pageWindow } from "@/lib/api/pagination";
import { STATUS_FILTERS, TYPE_FILTERS, type TransactionKind } from "@/lib/domain";
import { formatUserName } from "@/lib/user-name";

export { isTransactionKind, TRANSACTION_KINDS } from "@/lib/domain";

// Crypto transaction statuses are provider strings rather than an enum.
const CRYPTO_STATUS_VALUES: Record<(typeof STATUS_FILTERS)[number], string[]> = {
  pending: ["pending", "PENDING"],
  processing: ["processing", "in_progress", "PROCESSING"],
  completed: ["completed", "complete", "success", "confirmed", "SUCCESS", "COMPLETED"],
  failed: ["failed", "failure", "rejected", "FAILED"],
  cancelled: ["cancelled", "CANCELLED"],
};

const customerSelect = {
  select: { id: true, firstName: true, lastName: true, otherName: true, email: true },
} as const;

export interface TransactionFilters {
  q?: string;
  status?: string;
  txType?: string;
  customerId?: string;
  page: number;
  pageSize: number;
}

function enumStatus(status?: string): TransactionStatus | undefined {
  return status && (STATUS_FILTERS as readonly string[]).includes(status)
    ? (status.toUpperCase() as TransactionStatus)
    : undefined;
}

function enumType(kind: TransactionKind, txType?: string): TransactionType | undefined {
  return txType && TYPE_FILTERS[kind].includes(txType as TransactionType) ? (txType as TransactionType) : undefined;
}

function customerFilter(customerId?: string) {
  return customerId && isObjectId(customerId) ? { userId: customerId } : {};
}

export async function listFiatTransactions(f: TransactionFilters) {
  const q = f.q?.trim();
  const where: Prisma.FiatTransactionWhereInput = {
    ...customerFilter(f.customerId),
    ...(enumStatus(f.status) ? { status: enumStatus(f.status) } : {}),
    ...(enumType("fiat", f.txType) ? { type: enumType("fiat", f.txType) } : {}),
    ...(q
      ? {
        OR: [
          { reference: { contains: q, mode: "insensitive" } },
          { providerReference: { contains: q, mode: "insensitive" } },
          { providerTransactionId: { contains: q, mode: "insensitive" } },
        ],
      }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.fiatTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pageWindow(f.page, f.pageSize),
      include: { user: customerSelect },
    }),
    prisma.fiatTransaction.count({ where }),
  ]);
  return { items, total, page: f.page, pageSize: f.pageSize };
}

export async function listCryptoTransactions(f: TransactionFilters) {
  const q = f.q?.trim();
  const statusValues = f.status ? CRYPTO_STATUS_VALUES[f.status as keyof typeof CRYPTO_STATUS_VALUES] : undefined;
  const where: Prisma.CryptoTransactionWhereInput = {
    ...customerFilter(f.customerId),
    ...(statusValues ? { status: { in: statusValues } } : {}),
    ...(enumType("crypto", f.txType) ? { type: enumType("crypto", f.txType) } : {}),
    ...(q
      ? {
        OR: [
          { reference: { contains: q, mode: "insensitive" } },
          { hash: { contains: q, mode: "insensitive" } },
          { toAddress: { contains: q, mode: "insensitive" } },
          { fromAddress: { contains: q, mode: "insensitive" } },
        ],
      }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.cryptoTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pageWindow(f.page, f.pageSize),
      include: { user: customerSelect },
    }),
    prisma.cryptoTransaction.count({ where }),
  ]);
  return { items, total, page: f.page, pageSize: f.pageSize };
}

export async function listTradeTransactions(f: TransactionFilters) {
  const q = f.q?.trim();
  const where: Prisma.CryptoTradeTransactionWhereInput = {
    ...customerFilter(f.customerId),
    ...(enumStatus(f.status) ? { status: enumStatus(f.status) } : {}),
    ...(enumType("trade", f.txType) ? { type: enumType("trade", f.txType) } : {}),
    ...(q
      ? {
        OR: [
          { reference: { contains: q, mode: "insensitive" } },
          { walletAddress: { contains: q, mode: "insensitive" } },
        ],
      }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.cryptoTradeTransaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      ...pageWindow(f.page, f.pageSize),
      include: { user: customerSelect },
    }),
    prisma.cryptoTradeTransaction.count({ where }),
  ]);
  return { items, total, page: f.page, pageSize: f.pageSize };
}

export function getFiatTransaction(id: string) {
  return prisma.fiatTransaction.findUnique({ where: { id }, include: { user: customerSelect, payoutAccount: true } });
}

export function getCryptoTransaction(id: string) {
  return prisma.cryptoTransaction.findUnique({ where: { id }, include: { user: customerSelect, cryptoWallet: true } });
}

export function getTradeTransaction(id: string) {
  return prisma.cryptoTradeTransaction.findUnique({ where: { id }, include: { user: customerSelect } });
}

/** Reference lookup across all three transaction models (header search). */
export async function searchTransactionsByReference(q: string, take = 5) {
  const where = { reference: { contains: q, mode: "insensitive" as const } };
  const [fiat, crypto, trade] = await Promise.all([
    prisma.fiatTransaction.findMany({ where, take, orderBy: { createdAt: "desc" }, include: { user: customerSelect } }),
    prisma.cryptoTransaction.findMany({ where, take, orderBy: { createdAt: "desc" }, include: { user: customerSelect } }),
    prisma.cryptoTradeTransaction.findMany({ where, take, orderBy: { createdAt: "desc" }, include: { user: customerSelect } }),
  ]);
  return [
    ...fiat.map((t) => ({ id: t.id, reference: t.reference, kind: "fiat" as const, customerName: formatUserName(t.user) })),
    ...crypto.map((t) => ({ id: t.id, reference: t.reference, kind: "crypto" as const, customerName: formatUserName(t.user) })),
    ...trade.map((t) => ({ id: t.id, reference: t.reference, kind: "trade" as const, customerName: formatUserName(t.user) })),
  ];
}

function listByKind(kind: TransactionKind, filters: TransactionFilters) {
  if (kind === "crypto") return listCryptoTransactions(filters);
  if (kind === "trade") return listTradeTransactions(filters);
  return listFiatTransactions(filters);
}

/** Status counts for one kind and totals for every kind, scoped to a customer when given (ignores other filters). */
async function getTransactionStats(kind: TransactionKind, customerId?: string) {
  const scope = customerFilter(customerId);
  const countStatuses = (statuses: (typeof STATUS_FILTERS)[number][]) => {
    if (kind === "crypto") {
      return prisma.cryptoTransaction.count({
        where: { ...scope, status: { in: statuses.flatMap((s) => CRYPTO_STATUS_VALUES[s]) } },
      });
    }
    const where = { ...scope, status: { in: statuses.map((s) => s.toUpperCase() as TransactionStatus) } };
    return kind === "trade" ? prisma.cryptoTradeTransaction.count({ where }) : prisma.fiatTransaction.count({ where });
  };

  const [fiat, crypto, trade, completed, inProgress, unsuccessful] = await Promise.all([
    prisma.fiatTransaction.count({ where: scope }),
    prisma.cryptoTransaction.count({ where: scope }),
    prisma.cryptoTradeTransaction.count({ where: scope }),
    countStatuses(["completed"]),
    countStatuses(["pending", "processing"]),
    countStatuses(["failed", "cancelled"]),
  ]);

  return { kinds: { fiat, crypto, trade }, completed, inProgress, unsuccessful };
}

export async function listTransactions(kind: TransactionKind, filters: TransactionFilters) {
  const [list, stats] = await Promise.all([listByKind(kind, filters), getTransactionStats(kind, filters.customerId)]);
  return { ...list, stats };
}

export async function getTransaction(kind: TransactionKind, id: string) {
  const transaction =
    kind === "fiat"
      ? await getFiatTransaction(id)
      : kind === "crypto"
        ? await getCryptoTransaction(id)
        : await getTradeTransaction(id);
  if (!transaction) throw ApiError.notFound("Transaction not found");
  return transaction;
}
