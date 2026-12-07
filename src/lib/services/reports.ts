import { prisma } from "@/lib/db";
import { ACTIVITY_GROUPS } from "@/lib/domain";

const CRYPTO_COMPLETED = ["completed", "complete", "success", "confirmed", "SUCCESS", "COMPLETED"];

export interface VolumeRow {
  type: string;
  currency: string;
  count: number;
  completed: number;
  volume: number;
}

/** Amounts are stored as strings; malformed values count as 0 instead of failing the report. */
const toNumber = (field: string) => ({ $convert: { input: field, to: "double", onError: 0, onNull: 0 } });

function volumePipeline(since: Date, currencyField: string, amountField: string, completedStatuses: string[]) {
  const isCompleted = { $in: ["$status", completedStatuses] };
  return [
    { $match: { createdAt: { $gte: { $date: since.toISOString() } } } },
    {
      $group: {
        _id: { type: "$type", currency: currencyField },
        count: { $sum: 1 },
        completed: { $sum: { $cond: [isCompleted, 1, 0] } },
        volume: { $sum: { $cond: [isCompleted, toNumber(amountField), 0] } },
      },
    },
    { $sort: { "_id.type": 1, "_id.currency": 1 } },
  ];
}

function toRows(raw: unknown): VolumeRow[] {
  return (raw as { _id: { type: string | null; currency: string | null }; count: number; completed: number; volume: number }[]).map(
    (r) => ({
      type: r._id.type ?? "UNKNOWN",
      currency: r._id.currency ?? "—",
      count: r.count,
      completed: r.completed,
      volume: Math.round(r.volume * 1e8) / 1e8,
    }),
  );
}

export async function getReport(days: number) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [newCustomers, kycVerified, phoneVerified, signIns, fiat, crypto, trades] = await Promise.all([
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.userProfile.count({ where: { identityVerifiedAt: { gte: since } } }),
    prisma.userAuditLog.count({ where: { action: "PHONE_VERIFIED", createdAt: { gte: since } } }),
    prisma.userAuditLog.count({ where: { action: { in: [...ACTIVITY_GROUPS.signins] }, createdAt: { gte: since } } }),
    prisma.fiatTransaction.aggregateRaw({ pipeline: volumePipeline(since, "$currency", "$amount", ["COMPLETED"]) }),
    prisma.cryptoTransaction.aggregateRaw({
      pipeline: volumePipeline(since, "$tokenSymbol", "$amount", CRYPTO_COMPLETED),
    }),
    prisma.cryptoTradeTransaction.aggregateRaw({
      pipeline: volumePipeline(since, "$fiatCurrency", "$fiatAmount", ["COMPLETED"]),
    }),
  ]);

  return {
    days,
    since,
    customers: { newCustomers, kycVerified, phoneVerified, signIns },
    fiat: toRows(fiat),
    crypto: toRows(crypto),
    trades: toRows(trades),
  };
}
