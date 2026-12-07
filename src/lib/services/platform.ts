import type { PlatformSetting, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { maskSecret } from "@/lib/format";
import { FEATURE_FLAGS } from "@/lib/domain";

const SETTINGS_KEY = "default";

type ApiKeyField = keyof Pick<
  PlatformSetting,
  | "flutterWaveBaseUrl"
  | "flutterWaveSecretKey"
  | "openxswitchApiKey"
  | "openxswitchAccountId"
  | "dojahBaseUrl"
  | "dojahAppId"
  | "dojahWidgetId"
  | "dojahSecretKey"
  | "yellowcardBaseUrl"
  | "yellowcardApiKey"
  | "yellowcardSecretKey"
  | "quidaxPrivateKey"
  | "termiiBaseUrl"
  | "termiiApiKey"
  | "termiiSenderId"
>;

export const API_KEY_PROVIDERS: {
  id: string;
  name: string;
  description: string;
  fields: { key: ApiKeyField; label: string; secret: boolean; url?: boolean; placeholder?: string }[];
}[] = [
    {
      id: "flutterWave",
      name: "FlutterWave",
      description: "Bank list, account resolution, virtual accounts and transfers",
      fields: [
        { key: "flutterWaveBaseUrl", label: "Base URL", secret: false, url: true, placeholder: "https://api.flutterWave.com/v3" },
        { key: "flutterWaveSecretKey", label: "Secret key", secret: true },
      ],
    },
    {
      id: "openxswitch",
      name: "OpenXSwitch",
      description: "Crypto wallets, balances, withdrawals and market data",
      fields: [
        { key: "openxswitchAccountId", label: "Account ID", secret: false },
        { key: "openxswitchApiKey", label: "API key", secret: true },
      ],
    },
    {
      id: "dojah",
      name: "Dojah",
      description: "Identity verification (KYC)",
      fields: [
        { key: "dojahBaseUrl", label: "Base URL", secret: false, url: true, placeholder: "https://api.dojah.io" },
        { key: "dojahAppId", label: "App ID", secret: false },
        { key: "dojahWidgetId", label: "Widget ID", secret: false },
        { key: "dojahSecretKey", label: "Secret key", secret: true },
      ],
    },
    {
      id: "yellowcard",
      name: "Yellow Card",
      description: "USD/local exchange rates and reference data",
      fields: [
        { key: "yellowcardBaseUrl", label: "Base URL", secret: false, url: true, placeholder: "https://sandbox.api.yellowcard.io" },
        { key: "yellowcardApiKey", label: "API key", secret: true },
        { key: "yellowcardSecretKey", label: "Secret key", secret: true },
      ],
    },
    {
      id: "quidax",
      name: "Quidax",
      description: "Crypto buy and sell transactions",
      fields: [
        { key: "quidaxPrivateKey", label: "Private key", secret: true },
      ],
    },
    {
      id: "termii",
      name: "Termii",
      description: "SMS delivery for phone verification",
      fields: [
        { key: "termiiBaseUrl", label: "Base URL", secret: false, url: true, placeholder: "https://api.termii.com" },
        { key: "termiiApiKey", label: "API key", secret: true },
        { key: "termiiSenderId", label: "Sender ID", secret: false, placeholder: "..." },
      ],
    },
  ];

export const API_KEY_FIELDS = API_KEY_PROVIDERS.flatMap((p) => p.fields);



type LimitField = keyof Pick<
  PlatformSetting,
  | "cryptoBuyMin"
  | "cryptoBuyMax"
  | "cryptoSellMin"
  | "cryptoSellMax"
  | "cryptoSendMin"
  | "cryptoSendMax"
  | "cryptoConvertMin"
  | "cryptoConvertMax"
  | "fiatDepositMax"
  | "fiatWithdrawMin"
  | "fiatWithdrawMax"
  | "fiatSendMin"
  | "fiatSendMax"
  | "cardFundMin"
  | "cardFundMax"
  | "cardWithdrawMin"
  | "cardWithdrawMax"
>;

/** Units match the backend: LOCAL = the customer's own fiat currency. */
export const TRANSACTION_LIMITS: { label: string; unit: "LOCAL" | "USD"; min?: LimitField; max: LimitField }[] = [
  { label: "Crypto buy", unit: "LOCAL", min: "cryptoBuyMin", max: "cryptoBuyMax" },
  { label: "Crypto sell", unit: "USD", min: "cryptoSellMin", max: "cryptoSellMax" },
  { label: "Crypto send", unit: "USD", min: "cryptoSendMin", max: "cryptoSendMax" },
  { label: "Crypto convert", unit: "USD", min: "cryptoConvertMin", max: "cryptoConvertMax" },
  { label: "Fiat deposit", unit: "LOCAL", max: "fiatDepositMax" },
  { label: "Fiat withdraw", unit: "LOCAL", min: "fiatWithdrawMin", max: "fiatWithdrawMax" },
  { label: "Fiat send", unit: "LOCAL", min: "fiatSendMin", max: "fiatSendMax" },
  { label: "Card fund", unit: "LOCAL", min: "cardFundMin", max: "cardFundMax" },
  { label: "Card withdraw", unit: "USD", min: "cardWithdrawMin", max: "cardWithdrawMax" },
];

export const LIMIT_FIELDS: LimitField[] = TRANSACTION_LIMITS.flatMap((l) => (l.min ? [l.min, l.max] : [l.max]));

export type PlatformFeeField = keyof Pick<
  PlatformSetting,
  "fiatWithdrawFeePercent" | "cryptoBuyFeePercent" | "cryptoSellFeePercent"
>;

/** Percentages; `fallback` matches the backend's default for settings records that predate the field. */
export const PLATFORM_FEES: { key: PlatformFeeField; label: string; hint: string; fallback: number }[] = [
  {
    key: "fiatWithdrawFeePercent",
    label: "Fiat withdrawal fee (%)",
    hint: "Charged on top of the amount for bank and mobile money withdrawals.",
    fallback: 0,
  },
  {
    key: "cryptoBuyFeePercent",
    label: "Crypto buy fee (%)",
    hint: "Charged on top of the fiat amount when a customer buys crypto.",
    fallback: 0,
  },
  {
    key: "cryptoSellFeePercent",
    label: "Crypto sell fee (%)",
    hint: "Taken out of the fiat proceeds when a customer sells crypto.",
    fallback: 0,
  },
];

const LEGACY_API_KEY_FIELDS: Record<string, ApiKeyField> = {
  FLUTTERWAVE_BASE_URL: "flutterWaveBaseUrl",
  FLUTTERWAVE_SECRET_KEY: "flutterWaveSecretKey",
  OPENXSWITCH_API_KEY: "openxswitchApiKey",
  OPENXSWITCH_ACCOUNT_ID: "openxswitchAccountId",
  DOJAH_WIDGET_ID: "dojahWidgetId",
  DOJAH_APP_ID: "dojahAppId",
  DOJAH_SECRET_KEY: "dojahSecretKey",
  DOJAH_BASE_URL: "dojahBaseUrl",
  YELLOWCARD_BASE_URL: "yellowcardBaseUrl",
  YELLOWCARD_API_KEY: "yellowcardApiKey",
  YELLOWCARD_SECRET_KEY: "yellowcardSecretKey",
  QUIDAX_PRIVATE_KEY: "quidaxPrivateKey",
  TERMII_BASE_URL: "termiiBaseUrl",
  TERMII_API_KEY: "termiiApiKey",
  TERMII_SENDER_ID: "termiiSenderId",
};

/** One-time copy of keys from the old `api_keys` collection when the settings record is first created. */
async function readLegacyApiKeys(): Promise<Partial<Record<ApiKeyField, string>>> {
  try {
    const res = (await prisma.$runCommandRaw({ find: "api_keys", sort: { createdAt: -1 }, limit: 1 })) as {
      cursor?: { firstBatch?: Record<string, unknown>[] };
    };
    const doc = res.cursor?.firstBatch?.[0];
    if (!doc) return {};

    return Object.fromEntries(
      Object.entries(LEGACY_API_KEY_FIELDS)
        .filter(([legacyField]) => typeof doc[legacyField] === "string")
        .map(([legacyField, field]) => [field, doc[legacyField] as string]),
    );
  } catch (error) {
    console.warn("[platform] Could not read legacy api_keys collection", error);
    return {};
  }
}

export async function getPlatformSettings(): Promise<PlatformSetting> {
  const existing = await prisma.platformSetting.findUnique({ where: { key: SETTINGS_KEY } });
  if (existing) return existing;

  return prisma.platformSetting.upsert({
    where: { key: SETTINGS_KEY },
    update: {},
    create: { ...(await readLegacyApiKeys()), key: SETTINGS_KEY, modifiedBy: "ADMIN" },
  });
}

/** Flags, limits, fees and change metadata — never the API keys. */
export async function getPlatformControls() {
  const s = await getPlatformSettings();
  return {
    maintenanceMode: s.maintenanceMode,
    maintenanceMessage: s.maintenanceMessage,
    features: FEATURE_FLAGS.map((f) => ({ ...f, enabled: s[f.key] ?? true })),
    limits: TRANSACTION_LIMITS.map((l) => ({
      label: l.label,
      unit: l.unit,
      min: l.min ? { key: l.min, value: s[l.min] } : undefined,
      max: { key: l.max, value: s[l.max] },
    })),
    fees: PLATFORM_FEES.map((fee) => ({ ...fee, value: s[fee.key] ?? fee.fallback })),
    modifiedBy: s.modifiedBy,
    updatedAt: s.updatedAt ?? s.createdAt,
  };
}

/** API key configuration with secrets masked to their last four characters. */
export async function getApiKeyOverview() {
  const s = await getPlatformSettings();
  return {
    modifiedBy: s.modifiedBy,
    updatedAt: s.updatedAt ?? s.createdAt,
    providers: API_KEY_PROVIDERS.map((provider) => {
      const fields = provider.fields.map((field) => {
        const value = s[field.key] ?? "";
        return {
          key: field.key,
          label: field.label,
          secret: field.secret,
          placeholder: field.placeholder,
          value: field.secret ? "" : value,
          display: field.secret ? maskSecret(value) : value || null,
          isSet: !!value,
        };
      });
      return {
        id: provider.id,
        name: provider.name,
        description: provider.description,
        configured: fields.filter((f) => f.secret).every((f) => f.isSet),
        fields,
      };
    }),
  };
}

/** Secret fields left blank keep their current value; other fields left blank are cleared. */
export async function updateApiKeys(values: Record<string, string>, modifiedBy: string) {
  const data: Record<string, string | null> = {};
  for (const [key, raw] of Object.entries(values)) {
    const field = API_KEY_FIELDS.find((f) => f.key === key);
    if (!field) throw ApiError.badRequest(`Unknown field: ${key}`);

    const value = raw.trim();
    if (field.secret && !value) continue;
    if (field.url && value && !/^https?:\/\/\S+$/.test(value)) {
      throw ApiError.badRequest(`${field.label} must be a valid URL`);
    }
    data[key] = value || null;
  }

  if (Object.keys(data).length > 0) await updatePlatformSettings(data, modifiedBy);
}

export async function updatePlatformControls(
  input: {
    features?: Record<string, boolean>;
    maintenanceMode?: boolean;
    maintenanceMessage?: string;
    limits?: Record<string, number>;
    fees?: Partial<Record<PlatformFeeField, number>>;
  },
  modifiedBy: string,
) {
  const data: Record<string, boolean | string | number> = {};

  for (const [key, value] of Object.entries(input.fees ?? {})) {
    const fee = PLATFORM_FEES.find((f) => f.key === key);
    if (!fee) throw ApiError.badRequest(`Unknown fee: ${key}`);
    if (value === undefined) continue;
    if (value < 0 || value > 100) throw ApiError.badRequest(`${fee.label.replace(" (%)", "")} must be between 0% and 100%`);
    data[key] = value;
  }

  for (const [key, value] of Object.entries(input.features ?? {})) {
    if (!FEATURE_FLAGS.some((f) => f.key === key)) throw ApiError.badRequest(`Unknown setting: ${key}`);
    data[key] = value;
  }
  if (input.maintenanceMode !== undefined) data.maintenanceMode = input.maintenanceMode;
  if (input.maintenanceMessage !== undefined) data.maintenanceMessage = input.maintenanceMessage.trim();

  if (input.limits) {
    for (const key of Object.keys(input.limits)) {
      if (!(LIMIT_FIELDS as string[]).includes(key)) throw ApiError.badRequest(`Unknown limit: ${key}`);
    }
    const merged = { ...(await getPlatformSettings()), ...input.limits };
    for (const limit of TRANSACTION_LIMITS) {
      if (limit.min && merged[limit.min] > merged[limit.max]) {
        throw ApiError.badRequest(`${limit.label}: minimum cannot exceed maximum`);
      }
    }
    Object.assign(data, input.limits);
  }

  if (Object.keys(data).length > 0) await updatePlatformSettings(data, modifiedBy);
}

/** The backend reads settings from the same database and picks up changes within ~15 seconds. */
export async function updatePlatformSettings(data: Prisma.PlatformSettingUpdateInput, modifiedBy: string) {
  await getPlatformSettings();
  return prisma.platformSetting.update({
    where: { key: SETTINGS_KEY },
    data: { ...data, modifiedBy },
  });
}
