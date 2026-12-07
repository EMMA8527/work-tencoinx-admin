/**
 * Moves KYC to two tiers: tier 1 is phone verification, tier 2 is identity verification.
 * - Customers above level 2, or linked to a tier above 2, move to their country's tier 2.
 * - Tier rules above level 2 are deleted.
 * - Tier 1 and 2 titles, requirements and accepted documents are reset to the defaults; limits are kept.
 * Safe to re-run. Dry run by default.
 * Usage: npm run db:migrate-kyc-tiers            (preview)
 *        npm run db:migrate-kyc-tiers -- --apply (write)
 */
import { PrismaClient } from "@prisma/client";
import { DEFAULT_KYC_TIERS } from "../src/lib/seed/fiat-currencies";

const MAX_LEVEL = 2;
const apply = process.argv.includes("--apply");

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);

async function main() {
  const prisma = new PrismaClient();

  try {
    const configs = await prisma.fiatCurrencyConfig.findMany({
      select: {
        id: true,
        country: true,
        countryCode: true,
        kycTiers: { select: { id: true, level: true, title: true, requirements: true, documentTypes: true } },
      },
    });
    const configById = new Map(configs.map((c) => [c.id, c]));
    const configByCountryCode = new Map(configs.map((c) => [c.countryCode, c]));
    const retiredTiers = configs.flatMap((c) =>
      c.kycTiers.filter((t) => t.level > MAX_LEVEL).map((t) => ({ ...t, country: c.country })),
    );

    console.log(apply ? "Applying KYC tier migration\n" : "Dry run (pass --apply to write)\n");

    const customers = await prisma.userProfile.findMany({
      where: {
        OR: [{ kycLevel: { gt: MAX_LEVEL } }, { kycTierId: { in: retiredTiers.map((t) => t.id) } }],
      },
      select: { userId: true, kycLevel: true, fiatCurrencyConfigId: true, countryCode: true },
    });

    for (const customer of customers) {
      const config =
        (customer.fiatCurrencyConfigId && configById.get(customer.fiatCurrencyConfigId)) ||
        configByCountryCode.get(customer.countryCode);
      const identityTier = config?.kycTiers.find((t) => t.level === MAX_LEVEL) ?? null;

      console.log(
        `Customer ${customer.userId}: level ${customer.kycLevel} → ${MAX_LEVEL}` +
        (identityTier ? "" : ` (no tier ${MAX_LEVEL} for ${customer.countryCode}; tier link cleared)`),
      );
      if (apply) {
        await prisma.userProfile.update({
          where: { userId: customer.userId },
          data: { kycLevel: MAX_LEVEL, kycTierId: identityTier?.id ?? null },
        });
      }
    }

    for (const tier of retiredTiers) {
      console.log(`Delete ${tier.country} tier ${tier.level} (${tier.title})`);
    }
    if (apply && retiredTiers.length > 0) {
      await prisma.kycTierRule.deleteMany({ where: { id: { in: retiredTiers.map((t) => t.id) } } });
    }

    let tiersUpdated = 0;
    for (const config of configs) {
      for (const defaults of DEFAULT_KYC_TIERS[config.countryCode] ?? []) {
        const tier = config.kycTiers.find((t) => t.level === defaults.level);
        if (
          !tier ||
          (tier.title === defaults.title &&
            sameList(tier.requirements, defaults.requirements) &&
            sameList(tier.documentTypes, defaults.documentTypes))
        ) {
          continue;
        }

        console.log(`Update ${config.country} tier ${tier.level}: "${tier.title}" → "${defaults.title}"`);
        tiersUpdated++;
        if (apply) {
          await prisma.kycTierRule.update({
            where: { id: tier.id },
            data: { title: defaults.title, requirements: defaults.requirements, documentTypes: defaults.documentTypes },
          });
        }
      }
    }

    console.log(
      `\n${apply ? "Done" : "Would change"}: ${customers.length} customers moved, ` +
      `${retiredTiers.length} tiers deleted, ${tiersUpdated} tiers updated.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
