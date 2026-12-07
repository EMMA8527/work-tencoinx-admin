import { z } from "zod";

export const PAYMENT_METHODS = [
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "mobile_money", label: "Mobile money" },
  { value: "card", label: "Card" },
] as const;

const limit = (label: string) => z.number().int(`${label} must be a whole number`).min(0, `${label} must be zero or more`);

/** Country and currency codes are fixed once imported: customer profiles and rates reference them. */
export const fiatCurrencySchema = z
  .object({
    country: z.string().trim().min(1, "Enter the country name").max(60),
    flag: z.string().trim().max(16),
    currencyName: z.string().trim().min(1, "Enter the currency name").max(60),
    symbol: z.string().trim().min(1, "Enter the currency symbol").max(8),
    phonePrefix: z.string().trim().regex(/^\+\d{1,4}$/, "Phone prefix must look like +234"),
    lang: z.string().trim().regex(/^[a-z]{2}(-[A-Z]{2})?$/, "Language must be a code like en or fr"),
    isActive: z.boolean(),
    depositEnabled: z.boolean(),
    withdrawEnabled: z.boolean(),
    note: z.string().trim().max(300),
    paymentMethods: z
      .array(z.enum(PAYMENT_METHODS.map((m) => m.value) as [string, ...string[]]))
      .refine((methods) => new Set(methods).size === methods.length, "Each payment method can only be added once"),
    minDeposit: limit("Minimum deposit"),
    maxDeposit: limit("Maximum deposit"),
    minWithdraw: limit("Minimum withdrawal"),
    maxWithdraw: limit("Maximum withdrawal"),
  })
  .refine((c) => c.minDeposit <= c.maxDeposit, "Minimum deposit cannot exceed the maximum")
  .refine((c) => c.minWithdraw <= c.maxWithdraw, "Minimum withdrawal cannot exceed the maximum");

export type FiatCurrencyInput = z.infer<typeof fiatCurrencySchema>;

const stringList = z.array(z.string().trim().min(1).max(80)).max(20);

/** A limit of 0 means unlimited. */
export const kycTierSchema = z
  .object({
    title: z.string().trim().min(1, "Enter the tier title").max(60),
    dailyLimitLocal: z.number().finite().min(0, "Daily limit must be zero or more"),
    monthlyLimitLocal: z.number().finite().min(0, "Monthly limit must be zero or more"),
    requirements: stringList,
    documentTypes: stringList,
  })
  .refine(
    (t) => t.dailyLimitLocal === 0 || t.monthlyLimitLocal === 0 || t.dailyLimitLocal <= t.monthlyLimitLocal,
    "Daily limit cannot exceed the monthly limit",
  )
  .refine(
    (t) => !(t.dailyLimitLocal === 0 && t.monthlyLimitLocal > 0),
    "An unlimited daily limit needs an unlimited monthly limit too",
  );

export type KycTierInput = z.infer<typeof kycTierSchema>;

/** `FiatCurrencyConfig` ids are slugs such as "ng_ngn", not ObjectIds. */
export function isCurrencyConfigId(value: string) {
  return /^[a-z0-9_-]{2,40}$/i.test(value);
}
