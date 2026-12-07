import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ACTIVITY_GROUPS, USER_ACTIVITY_LABELS, type ActivityTab } from "@/lib/domain";

const customerSelect = {
  select: { id: true, firstName: true, lastName: true, otherName: true, email: true },
} as const;

/** One row shape for every activity tab so a single table can render them. */
export interface ActivityRow {
  id: string;
  at: Date;
  customer: { id: string; firstName: string; lastName: string; otherName: string | null; email: string } | null;
  event: string;
  detail: string;
  amount: string | null;
  status: string | null;
  href: string | null;
}

interface ActivityQuery {
  tab: ActivityTab;
  asset: "fiat" | "crypto";
  page: number;
  pageSize: number;
  userId?: string;
}

export async function listActivity(query: ActivityQuery) {
  const { items, total } = await loadTab(query, (query.page - 1) * query.pageSize, query.pageSize);
  return { items, total, page: query.page, pageSize: query.pageSize };
}

async function loadTab(
  { tab, asset, userId }: ActivityQuery,
  skip: number,
  take: number,
): Promise<{ items: ActivityRow[]; total: number }> {
  const forUser = userId ? { userId } : {};

  switch (tab) {
    case "signups": {
      const where: Prisma.UserWhereInput = userId ? { id: userId } : {};
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take,
          select: { id: true, firstName: true, lastName: true, otherName: true, email: true, createdAt: true, accountStatus: true, profile: { select: { country: true, countryCode: true } } },
        }),
        prisma.user.count({ where }),
      ]);
      return {
        total,
        items: users.map((u) => ({
          id: u.id,
          at: u.createdAt,
          customer: { id: u.id, firstName: u.firstName, lastName: u.lastName, otherName: u.otherName, email: u.email },
          event: "Signed up",
          detail: u.profile?.country || u.profile?.countryCode || "",
          amount: null,
          status: u.accountStatus,
          href: `/admin/customers/${u.id}`,
        })),
      };
    }

    case "deposits":
    case "withdrawals": {
      const type = tab === "deposits" ? "DEPOSIT" : "WITHDRAW";
      const label = tab === "deposits" ? "Deposit" : "Withdrawal";
      if (asset === "fiat") {
        const where: Prisma.FiatTransactionWhereInput = { type, ...forUser };
        const [rows, total] = await Promise.all([
          prisma.fiatTransaction.findMany({ where, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
          prisma.fiatTransaction.count({ where }),
        ]);
        return {
          total,
          items: rows.map((t) => ({
            id: t.id,
            at: t.createdAt,
            customer: t.user,
            event: `Fiat ${label.toLowerCase()}`,
            detail: `${t.method.replaceAll("_", " ").toLowerCase()} · ${t.reference}`,
            amount: `${t.amount} ${t.currency}`,
            status: t.status,
            href: `/admin/transactions/fiat/${t.id}`,
          })),
        };
      }
      const where: Prisma.CryptoTransactionWhereInput = { type, ...forUser };
      const [rows, total] = await Promise.all([
        prisma.cryptoTransaction.findMany({ where, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
        prisma.cryptoTransaction.count({ where }),
      ]);
      return {
        total,
        items: rows.map((t) => ({
          id: t.id,
          at: t.createdAt,
          customer: t.user,
          event: `Crypto ${label.toLowerCase()}`,
          detail: `${t.blockchain} · ${t.reference}`,
          amount: `${t.amount} ${t.tokenSymbol}`,
          status: t.status,
          href: `/admin/transactions/crypto/${t.id}`,
        })),
      };
    }

    case "trades": {
      const [rows, total] = await Promise.all([
        prisma.cryptoTradeTransaction.findMany({ where: forUser, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
        prisma.cryptoTradeTransaction.count({ where: forUser }),
      ]);
      return {
        total,
        items: rows.map((t) => ({
          id: t.id,
          at: t.createdAt,
          customer: t.user,
          event: t.type === "BUY_CRYPTO" ? "Bought crypto" : "Sold crypto",
          detail: `${t.cryptoAmount} ${t.cryptoCurrency} on ${t.cryptoNetwork} · ${t.reference}`,
          amount: `${t.fiatAmount} ${t.fiatCurrency}`,
          status: t.status,
          href: `/admin/transactions/trade/${t.id}`,
        })),
      };
    }

    case "wallets": {
      if (asset === "fiat") {
        const [rows, total] = await Promise.all([
          prisma.virtualAccount.findMany({ where: forUser, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
          prisma.virtualAccount.count({ where: forUser }),
        ]);
        return {
          total,
          items: rows.map((v) => ({
            id: v.id,
            at: v.createdAt,
            customer: v.user,
            event: "Virtual account created",
            detail: `${v.bankName || v.provider || "Bank"} · ${v.accountNumber}`,
            amount: v.currencyCode,
            status: v.status,
            href: `/admin/customers/${v.userId}`,
          })),
        };
      }
      const [rows, total] = await Promise.all([
        prisma.cryptoWallet.findMany({ where: forUser, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
        prisma.cryptoWallet.count({ where: forUser }),
      ]);
      return {
        total,
        items: rows.map((w) => ({
          id: w.id,
          at: w.createdAt,
          customer: w.user,
          event: "Crypto wallet created",
          detail: `${w.chain} · ${w.address}`,
          amount: null,
          status: null,
          href: `/admin/customers/${w.userId}`,
        })),
      };
    }

    default: {
      const actions = tab === "all" ? undefined : ACTIVITY_GROUPS[tab as keyof typeof ACTIVITY_GROUPS];
      const where: Prisma.UserAuditLogWhereInput = { ...forUser, ...(actions ? { action: { in: [...actions] } } : {}) };
      const [rows, total] = await Promise.all([
        prisma.userAuditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip, take, include: { user: customerSelect } }),
        prisma.userAuditLog.count({ where }),
      ]);
      return {
        total,
        items: rows.map((log) => ({
          id: log.id,
          at: log.createdAt,
          customer: log.user,
          event: USER_ACTIVITY_LABELS[log.action] ?? log.action,
          detail: [log.description, log.ipAddress ? `IP ${log.ipAddress}` : null].filter(Boolean).join(" · "),
          amount: null,
          status: null,
          href: null,
        })),
      };
    }
  }
}
