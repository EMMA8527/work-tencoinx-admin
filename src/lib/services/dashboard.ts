import { prisma } from "@/lib/db";
import { API_PERMISSION, hasPermission } from "@/lib/permissions";
import { FEATURE_FLAGS } from "@/lib/domain";
import { getPlatformSettings } from "./platform";

const SERIES_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const RATE_STALE_MS = DAY_MS;

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Daily counts for the last `SERIES_DAYS` days plus totals for this period and the one before it. */
function dailySeries(dates: Date[], today: Date) {
  const start = new Date(today.getTime() - (SERIES_DAYS - 1) * DAY_MS);
  const previousStart = new Date(start.getTime() - SERIES_DAYS * DAY_MS);
  const buckets = new Map<string, number>();
  let previous = 0;
  for (const date of dates) {
    if (date >= start) {
      const key = date.toISOString().slice(0, 10);
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    } else if (date >= previousStart) {
      previous += 1;
    }
  }
  const series = Array.from({ length: SERIES_DAYS }, (_, i) => {
    const date = new Date(start.getTime() + i * DAY_MS).toISOString().slice(0, 10);
    return { date, value: buckets.get(date) ?? 0 };
  });
  const current = series.reduce((sum, point) => sum + point.value, 0);
  return { series, current, previous };
}

/** Period-over-period change, or null when there is nothing to compare against. */
function changePct(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

async function getCustomerOverview() {
  const today = startOfUtcDay(new Date());
  const since = new Date(today.getTime() - (2 * SERIES_DAYS - 1) * DAY_MS);
  const recent = { createdAt: { gte: since } };
  const createdAt = { createdAt: true } as const;

  const [
    customers,
    activeCustomers,
    verified,
    pendingKyc,
    pendingReview,
    fiatCount,
    cryptoCount,
    tradeCount,
    pendingFiat,
    recentFiat,
    recentTrades,
    signupDates,
    fiatDates,
    cryptoDates,
    tradeDates,
    countryGroups,
    countryConfigs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { accountStatus: "ACTIVE" } }),
    prisma.userProfile.count({ where: { kycStatus: "VERIFIED" } }),
    prisma.userProfile.count({ where: { kycStatus: "PENDING" } }),
    prisma.userProfile.count({ where: { isUnderReview: true } }),
    prisma.fiatTransaction.count(),
    prisma.cryptoTransaction.count(),
    prisma.cryptoTradeTransaction.count(),
    prisma.fiatTransaction.count({ where: { status: { in: ["PENDING", "PROCESSING"] } } }),
    prisma.fiatTransaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { id: true, firstName: true, lastName: true, otherName: true } } },
    }),
    prisma.cryptoTradeTransaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: { select: { id: true, firstName: true, lastName: true, otherName: true } } },
    }),
    prisma.user.findMany({ where: recent, select: createdAt }),
    prisma.fiatTransaction.findMany({ where: recent, select: createdAt }),
    prisma.cryptoTransaction.findMany({ where: recent, select: createdAt }),
    prisma.cryptoTradeTransaction.findMany({ where: recent, select: createdAt }),
    prisma.userProfile.groupBy({ by: ["countryCode"], _count: { _all: true } }),
    prisma.fiatCurrencyConfig.findMany({ select: { countryCode: true, country: true, flag: true } }),
  ]);

  const signups = dailySeries(
    signupDates.map((u) => u.createdAt),
    today,
  );
  const transactions = dailySeries(
    [...fiatDates, ...cryptoDates, ...tradeDates].map((t) => t.createdAt),
    today,
  );

  const configByCode = new Map(countryConfigs.map((c) => [c.countryCode, c]));
  const profiles = countryGroups.reduce((sum, g) => sum + g._count._all, 0);
  const countries = countryGroups
    .map((g) => ({
      countryCode: g.countryCode,
      country: configByCode.get(g.countryCode)?.country ?? g.countryCode,
      flag: configByCode.get(g.countryCode)?.flag ?? null,
      customers: g._count._all,
      pct: profiles ? Math.round((g._count._all / profiles) * 100) : 0,
    }))
    .sort((a, b) => b.customers - a.customers);

  return {
    customers,
    activeCustomers,
    verified,
    pendingKyc,
    pendingReview,
    fiatCount,
    cryptoCount,
    tradeCount,
    pendingFiat,
    recentFiat,
    recentTrades,
    signups: { ...signups, changePct: changePct(signups.current, signups.previous) },
    transactions: { ...transactions, changePct: changePct(transactions.current, transactions.previous) },
    countries,
  };
}

async function getTeamOverview() {
  const [active, invited] = await Promise.all([
    prisma.adminUser.count({ where: { status: "ACTIVE" } }),
    prisma.adminUser.count({ where: { status: "INVITED" } }),
  ]);
  return { active, invited };
}

async function getPlatformOverview() {
  const [s, rates, configs] = await Promise.all([
    getPlatformSettings(),
    prisma.exchangeRate.findMany({ orderBy: { currency: "asc" } }),
    prisma.fiatCurrencyConfig.findMany({ select: { currencyCode: true, flag: true, symbol: true } }),
  ]);
  const configByCurrency = new Map(configs.map((c) => [c.currencyCode, c]));
  const now = Date.now();
  return {
    maintenanceMode: s.maintenanceMode,
    features: FEATURE_FLAGS.map((f) => ({ key: f.key, label: f.label, enabled: s[f.key] ?? true })),
    rates: rates.map((r) => ({
      id: r.id,
      pair: `${r.baseCurrency}/${r.currency}`,
      currency: r.currency,
      flag: configByCurrency.get(r.currency)?.flag ?? null,
      symbol: configByCurrency.get(r.currency)?.symbol ?? null,
      buy: r.buy,
      sell: r.sell,
      source: r.source,
      syncedAt: r.syncedAt,
      stale: now - r.syncedAt.getTime() > RATE_STALE_MS,
    })),
  };
}

/** Only the sections the admin is allowed to see are loaded. */
export async function getDashboard(permissions: string[]) {
  const [customers, team, platform] = await Promise.all([
    hasPermission(permissions, API_PERMISSION.CUSTOMERS_VIEW) ? getCustomerOverview() : null,
    hasPermission(permissions, API_PERMISSION.TEAM_VIEW) ? getTeamOverview() : null,
    hasPermission(permissions, API_PERMISSION.SETTINGS_VIEW) ? getPlatformOverview() : null,
  ]);
  return { customers, team, platform };
}
