import type { ExchangeRate, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { pageWindow } from "@/lib/api/pagination";
import { fetchYellowCardRates } from "@/lib/integrations/yellowcard";
import { DEFAULT_FIAT_CURRENCIES, DEFAULT_KYC_DOCUMENT_TYPES, DEFAULT_KYC_TIERS } from "@/lib/seed/fiat-currencies";
import type { FiatCurrencyInput, KycTierInput } from "@/lib/validation/currency";

function toRateView(rate: ExchangeRate | undefined) {
  if (!rate) return null;
  return {
    currency: rate.currency,
    baseCurrency: rate.baseCurrency,
    buy: rate.buy,
    sell: rate.sell,
    source: rate.source,
    rateId: rate.rateId,
    syncedAt: rate.syncedAt,
    providerUpdatedAt: rate.providerUpdatedAt,
  };
}

/** Supported countries with their currency's synced rate; stats cover every country, not just the page. */
export async function listCurrencies(f: { q?: string; page: number; pageSize: number }) {
  const q = f.q?.trim();
  const where: Prisma.FiatCurrencyConfigWhereInput = q
    ? {
      OR: [
        { country: { contains: q, mode: "insensitive" } },
        { countryCode: { contains: q, mode: "insensitive" } },
        { currencyCode: { contains: q, mode: "insensitive" } },
        { currencyName: { contains: q, mode: "insensitive" } },
      ],
    }
    : {};

  const [configs, total, summary, rates] = await Promise.all([
    prisma.fiatCurrencyConfig.findMany({
      where,
      orderBy: { country: "asc" },
      ...pageWindow(f.page, f.pageSize),
      include: { _count: { select: { kycTiers: true, userProfiles: true } } },
    }),
    prisma.fiatCurrencyConfig.count({ where }),
    prisma.fiatCurrencyConfig.findMany({
      select: { id: true, countryCode: true, currencyCode: true, isActive: true },
    }),
    prisma.exchangeRate.findMany(),
  ]);
  const rateByCurrency = new Map(rates.map((r) => [r.currency, r]));

  const importedIds = new Set(summary.map((c) => c.id));
  const importedCountries = new Set(summary.map((c) => c.countryCode));
  const missingDefaults = DEFAULT_FIAT_CURRENCIES.filter(
    (d) => !importedIds.has(d.id) && !importedCountries.has(d.countryCode),
  ).length;
  const active = summary.filter((c) => c.isActive);
  const activeCurrencies = new Set(active.map((c) => c.currencyCode));

  return {
    items: configs.map(({ _count, ...config }) => ({
      ...config,
      tierCount: _count.kycTiers,
      customerCount: _count.userProfiles,
      rate: toRateView(rateByCurrency.get(config.currencyCode)),
    })),
    total,
    page: f.page,
    pageSize: f.pageSize,
    missingDefaults,
    stats: {
      countries: summary.length,
      activeCountries: active.length,
      currencies: activeCurrencies.size,
      currenciesWithoutRate: [...activeCurrencies].filter((c) => !rateByCurrency.has(c)).length,
    },
  };
}

export async function getCurrency(id: string) {
  const config = await prisma.fiatCurrencyConfig.findUnique({
    where: { id },
    include: {
      kycTiers: { orderBy: { level: "asc" }, include: { _count: { select: { userProfiles: true } } } },
      kycDocumentTypes: { orderBy: { type: "asc" } },
      _count: { select: { userProfiles: true } },
    },
  });
  if (!config) throw ApiError.notFound("Country not found");

  const rate = await prisma.exchangeRate.findUnique({ where: { currency: config.currencyCode } });
  const { _count, kycTiers, ...rest } = config;
  return {
    ...rest,
    kycTiers: kycTiers.map(({ _count: tierCount, ...tier }) => ({ ...tier, customerCount: tierCount.userProfiles })),
    customerCount: _count.userProfiles,
    rate: toRateView(rate ?? undefined),
  };
}

export async function updateCurrency(id: string, input: Partial<FiatCurrencyInput>, modifiedBy: string) {
  const existing = await prisma.fiatCurrencyConfig.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw ApiError.notFound("Country not found");

  const { note, ...rest } = input;
  await prisma.fiatCurrencyConfig.update({
    where: { id },
    data: { ...rest, ...(note !== undefined ? { note: note || null } : {}), modifiedBy },
  });
}

export async function updateKycTier(id: string, input: KycTierInput) {
  const tier = await prisma.kycTierRule.findUnique({
    where: { id },
    select: { level: true, fiatCurrencyConfig: { select: { country: true } } },
  });
  if (!tier) throw ApiError.notFound("KYC tier not found");

  await prisma.kycTierRule.update({ where: { id }, data: input });
  return { level: tier.level, country: tier.fiatCurrencyConfig.country };
}

/**
 * Adds the default countries, KYC tiers and document types that are not in the database yet.
 * Existing records — including anything edited in the dashboard — are left untouched.
 */
export async function importDefaultCurrencies(modifiedBy: string) {
  const created = { countries: 0, kycTiers: 0, documentTypes: 0 };

  for (const defaults of DEFAULT_FIAT_CURRENCIES) {
    let config = await prisma.fiatCurrencyConfig.findFirst({
      where: { OR: [{ id: defaults.id }, { countryCode: defaults.countryCode }] },
      select: { id: true },
    });
    if (!config) {
      config = await prisma.fiatCurrencyConfig.create({
        data: { ...defaults, isActive: true, depositEnabled: true, withdrawEnabled: true, modifiedBy },
        select: { id: true },
      });
      created.countries++;
    }

    const [tiers, documentTypes] = await Promise.all([
      prisma.kycTierRule.findMany({ where: { fiatCurrencyConfigId: config.id }, select: { level: true } }),
      prisma.kycDocumentType.findMany({ where: { fiatCurrencyConfigId: config.id }, select: { type: true } }),
    ]);
    const existingLevels = new Set(tiers.map((t) => t.level));
    const existingTypes = new Set(documentTypes.map((d) => d.type));

    for (const tier of DEFAULT_KYC_TIERS[defaults.countryCode] ?? []) {
      if (existingLevels.has(tier.level)) continue;
      await prisma.kycTierRule.create({ data: { ...tier, fiatCurrencyConfigId: config.id } });
      created.kycTiers++;
    }

    for (const docType of DEFAULT_KYC_DOCUMENT_TYPES[defaults.countryCode] ?? []) {
      if (existingTypes.has(docType.type)) continue;
      await prisma.kycDocumentType.create({ data: { ...docType, fiatCurrencyConfigId: config.id } });
      created.documentTypes++;
    }
  }

  return created;
}

/** Pulls the current Yellow Card rate for one country's currency and stores it. Nothing else is touched. */
export async function syncCurrencyRate(id: string) {
  const config = await prisma.fiatCurrencyConfig.findUnique({
    where: { id },
    select: { currencyCode: true, countryCode: true },
  });
  if (!config) throw ApiError.notFound("Country not found");

  const currency = config.currencyCode.toUpperCase();
  const rates = (await fetchYellowCardRates(currency)).filter(
    (r) => r.code?.toUpperCase() === currency && Number(r.buy) > 0 && Number(r.sell) > 0,
  );
  // Several locales can share a currency (e.g. XOF); prefer this country's locale
  const rate = rates.find((r) => r.locale?.toUpperCase() === config.countryCode.toUpperCase()) ?? rates[0];
  if (!rate) throw ApiError.badRequest(`Yellow Card has no rate for ${currency}`);

  const data = {
    buy: Number(rate.buy),
    sell: Number(rate.sell),
    locale: rate.locale ?? null,
    rateId: rate.rateId ?? null,
    source: "YELLOWCARD",
    providerUpdatedAt: rate.updatedAt ? new Date(rate.updatedAt) : null,
    syncedAt: new Date(),
  };
  const saved = await prisma.exchangeRate.upsert({
    where: { currency },
    update: data,
    create: { currency, ...data },
  });
  return toRateView(saved)!;
}
