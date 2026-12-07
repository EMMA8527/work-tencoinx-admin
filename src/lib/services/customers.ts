import type { AccountStatus, KycStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { pageWindow } from "@/lib/api/pagination";
import type { ProfileFeatureKey } from "@/lib/domain";

export const ACCOUNT_STATUSES: AccountStatus[] = ["ACTIVE", "SUSPENDED", "FROZEN"];
export const KYC_STATUSES: KycStatus[] = ["PENDING", "VERIFIED", "FAILED"];



async function latestFiatBalance(userId: string, currency: string) {
  const latest = await prisma.fiatBalanceHistory.findFirst({
    where: { userId, currency },
    orderBy: { createdAt: "desc" },
    select: { afterBalance: true },
  });
  return latest?.afterBalance ?? "0";
}

export async function listCustomers(params: {
  q?: string;
  status?: string;
  kycStatus?: string;
  page: number;
  pageSize: number;
}) {
  const { pageSize } = params;
  const where: Prisma.UserWhereInput = {};
  const q = params.q?.trim();

  if (q) {
    const nameTerms = q.split(/\s+/).filter(Boolean);
    where.OR = [
      {
        AND: nameTerms.map((term) => ({
          OR: [
            { firstName: { contains: term, mode: "insensitive" as const } },
            { lastName: { contains: term, mode: "insensitive" as const } },
            { otherName: { contains: term, mode: "insensitive" as const } },
          ],
        })),
      },
      { email: { contains: q, mode: "insensitive" } },
      { username: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { uid: q },
    ];
  }
  if (params.status && ACCOUNT_STATUSES.includes(params.status as AccountStatus)) {
    where.accountStatus = params.status as AccountStatus;
  }
  if (params.kycStatus && KYC_STATUSES.includes(params.kycStatus as KycStatus)) {
    where.profile = { is: { kycStatus: params.kycStatus as KycStatus } };
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (params.page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        uid: true,
        firstName: true,
        lastName: true,
        otherName: true,
        email: true,
        phone: true,
        username: true,
        userType: true,
        accountStatus: true,
        createdAt: true,
        lastActiveAt: true,
        deletedAt: true,
        profile: {
          select: {
            avatar: true,
            kycLevel: true,
            kycStatus: true,
            country: true,
            countryCode: true,
            currencyCode: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const [items, stats] = await Promise.all([
    Promise.all(
      users.map(async (user) => {
        const currency = user.profile?.currencyCode ?? "NGN";
        return { ...user, currency, fiatBalance: await latestFiatBalance(user.id, currency) };
      }),
    ),
    getCustomerStats(),
  ]);

  return { items, total, page: params.page, pageSize, stats };
}

/** Platform-wide counts (not affected by list filters). */
async function getCustomerStats() {
  const [total, kycVerified, kycPending, suspended] = await Promise.all([
    prisma.user.count(),
    prisma.userProfile.count({ where: { kycStatus: "VERIFIED" } }),
    prisma.userProfile.count({ where: { kycStatus: "PENDING" } }),
    prisma.user.count({ where: { accountStatus: { in: ["SUSPENDED", "FROZEN"] } } }),
  ]);
  return { total, kycVerified, kycPending, suspended };
}

export async function getCustomer(id: string) {
  // Explicit select keeps credentials (password / PIN hashes, 2FA secret) out of the response.
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      uid: true,
      email: true,
      phone: true,
      firstName: true,
      lastName: true,
      otherName: true,
      username: true,
      userType: true,
      accountStatus: true,
      deletedAt: true,
      createdAt: true,
      lastActiveAt: true,
      profile: true,
      _count: {
        select: {
          cryptoWalletAssets: true,
          cryptoWallets: true,
          virtualAccounts: true,
          payoutAccounts: { where: { status: "ACTIVE" } },
          beneficiaries: true,
          devices: true,
        },
      },
    },
  });
  if (!user) throw ApiError.notFound("Customer not found");

  const currency = user.profile?.currencyCode ?? "NGN";
  const [fiatBalance, kyc, tokens] = await Promise.all([
    latestFiatBalance(user.id, currency),
    getCustomerKycTiers(user.profile),
    prisma.cryptoWalletAsset.findMany({ where: { userId: id }, select: { tokenSymbol: true }, distinct: ["tokenSymbol"] }),
  ]);

  return { user, currency, fiatBalance, kyc, tokenCount: tokens.length };
}

type PageArgs = { page: number; pageSize: number };

async function paged<T>(
  { page, pageSize }: PageArgs,
  load: (window: { skip: number; take: number }) => Promise<T[]>,
  count: Promise<number>,
) {
  const [items, total] = await Promise.all([load(pageWindow(page, pageSize)), count]);
  return { items, total, page, pageSize };
}

export function listCustomerAssets(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) => prisma.cryptoWalletAsset.findMany({ where, orderBy: { tokenSymbol: "asc" }, ...w }),
    prisma.cryptoWalletAsset.count({ where }),
  );
}

export function listCustomerWallets(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) => prisma.cryptoWallet.findMany({ where, orderBy: { createdAt: "desc" }, ...w }),
    prisma.cryptoWallet.count({ where }),
  );
}

export function listCustomerVirtualAccounts(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) => prisma.virtualAccount.findMany({ where, orderBy: { createdAt: "desc" }, ...w }),
    prisma.virtualAccount.count({ where }),
  );
}

export function listCustomerPayoutAccounts(userId: string, args: PageArgs) {
  const where = { userId, status: "ACTIVE" as const };
  return paged(
    args,
    (w) => prisma.payoutAccount.findMany({ where, orderBy: { createdAt: "desc" }, ...w }),
    prisma.payoutAccount.count({ where }),
  );
}

export function listCustomerBeneficiaries(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) =>
      prisma.beneficiary.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: { tcxUser: { select: { id: true, firstName: true, lastName: true, otherName: true, username: true } } },
        ...w,
      }),
    prisma.beneficiary.count({ where }),
  );
}

export function listCustomerDevices(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) => prisma.userDevice.findMany({ where, orderBy: { lastSeenAt: "desc" }, ...w }),
    prisma.userDevice.count({ where }),
  );
}

export function listCustomerKycHistory(userId: string, args: PageArgs) {
  const where = { userId };
  return paged(
    args,
    (w) => prisma.kycHistory.findMany({ where, orderBy: { createdAt: "desc" }, ...w }),
    prisma.kycHistory.count({ where }),
  );
}

export const CUSTOMER_RECORD_SECTIONS = {
  assets: listCustomerAssets,
  wallets: listCustomerWallets,
  "virtual-accounts": listCustomerVirtualAccounts,
  "payout-accounts": listCustomerPayoutAccounts,
  beneficiaries: listCustomerBeneficiaries,
  devices: listCustomerDevices,
  "kyc-history": listCustomerKycHistory,
} as const;

export type CustomerRecordSection = keyof typeof CUSTOMER_RECORD_SECTIONS;

type ProfileKycRef = { kycLevel: number; kycTierId: string | null; fiatCurrencyConfigId: string | null; countryCode: string };

/** The tiers of the customer's country, falling back to the country code for profiles without a config link. */
async function countryConfigId(profile: Pick<ProfileKycRef, "fiatCurrencyConfigId" | "countryCode">) {
  if (profile.fiatCurrencyConfigId) return profile.fiatCurrencyConfigId;
  const config = await prisma.fiatCurrencyConfig.findFirst({
    where: { countryCode: profile.countryCode },
    select: { id: true },
  });
  return config?.id ?? null;
}

/** Tiers for the customer's country and the one that applies to them (their assigned tier, else the one at their level). */
async function getCustomerKycTiers(profile: ProfileKycRef | null) {
  if (!profile) return { tiers: [], current: null, configId: null };
  const configId = await countryConfigId(profile);
  const tiers = configId
    ? await prisma.kycTierRule.findMany({ where: { fiatCurrencyConfigId: configId }, orderBy: { level: "asc" } })
    : [];
  const current =
    tiers.find((t) => t.id === profile.kycTierId) ?? tiers.find((t) => t.level === profile.kycLevel) ?? null;
  return { tiers, current, configId };
}

export async function updateCustomerControls(
  userId: string,
  data: {
    accountStatus?: AccountStatus;
    features?: Partial<Record<ProfileFeatureKey, boolean>>;
    kycLevel?: number;
  },
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { profile: { select: { fiatCurrencyConfigId: true, countryCode: true } } },
  });
  if (!user) throw ApiError.notFound("Customer not found");
  if ((data.features || data.kycLevel !== undefined) && !user.profile) {
    throw ApiError.conflict("Customer has no profile yet");
  }

  if (data.accountStatus) {
    await prisma.user.update({ where: { id: userId }, data: { accountStatus: data.accountStatus } });
  }
  if (data.features && Object.keys(data.features).length > 0) {
    await prisma.userProfile.update({ where: { userId }, data: data.features });
  }
  if (data.kycLevel !== undefined && user.profile) {
    let kycTierId: string | null = null;
    if (data.kycLevel > 0) {
      const configId = await countryConfigId(user.profile);
      const tier = configId
        ? await prisma.kycTierRule.findFirst({
          where: { fiatCurrencyConfigId: configId, level: data.kycLevel },
          select: { id: true },
        })
        : null;
      if (!tier) throw ApiError.badRequest(`The customer's country has no KYC tier ${data.kycLevel}`);
      kycTierId = tier.id;
    }
    await prisma.userProfile.update({ where: { userId }, data: { kycLevel: data.kycLevel, kycTierId } });
  }
}
