import type { TransactionType } from "@prisma/client";

/** Constants shared by the API layer and the UI. Must not import the database client. */

export const PROFILE_FEATURES = [
  { key: "fiatDepositsEnabled", label: "Fiat deposits" },
  { key: "fiatWithdrawalsEnabled", label: "Fiat withdrawals" },
  { key: "fiatSendEnabled", label: "Fiat send (to members)" },
  { key: "cryptoDepositsEnabled", label: "Crypto deposits" },
  { key: "cryptoWithdrawalsEnabled", label: "Crypto withdrawals" },
  { key: "tradingEnabled", label: "Trading (buy / sell)" },
] as const;

export type ProfileFeatureKey = (typeof PROFILE_FEATURES)[number]["key"];

export const FEATURE_FLAGS = [
  { key: "fiatDepositsEnabled", label: "Fiat deposits", hint: "Virtual account and mobile money deposit details." },
  { key: "fiatWithdrawalsEnabled", label: "Fiat withdrawals", hint: "Withdrawals to bank and mobile money payout accounts." },
  { key: "fiatSendEnabled", label: "Fiat send", hint: "Sending money from the Pay wallet to other TenCoinx members." },
  { key: "cryptoDepositsEnabled", label: "Crypto deposits", hint: "Showing crypto deposit addresses to customers." },
  { key: "cryptoWithdrawalsEnabled", label: "Crypto withdrawals", hint: "Sending crypto to external wallet addresses." },
  { key: "tradingEnabled", label: "Trading", hint: "Buying and selling crypto." },
  { key: "cardsEnabled", label: "Cards", hint: "Virtual card creation and management." },
] as const;

export type FeatureFlagKey = (typeof FEATURE_FLAGS)[number]["key"];

export const PAGE_SIZES = [10, 25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 10;

export const TRANSACTION_KINDS = ["fiat", "crypto", "trade"] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export function isTransactionKind(value: string | undefined): value is TransactionKind {
  return !!value && (TRANSACTION_KINDS as readonly string[]).includes(value);
}

export const STATUS_FILTERS = ["pending", "processing", "completed", "failed", "cancelled"] as const;

export const TYPE_FILTERS: Record<TransactionKind, TransactionType[]> = {
  fiat: ["DEPOSIT", "WITHDRAW", "SEND", "RECEIVE"],
  crypto: ["DEPOSIT", "WITHDRAW", "SEND", "RECEIVE", "BUY_CRYPTO", "SELL_CRYPTO"],
  trade: ["BUY_CRYPTO", "SELL_CRYPTO"],
};

/** Customer activity actions written to `user_audit_logs` by the backend. */
export const USER_ACTIVITY_LABELS: Record<string, string> = {
  USER_SIGNUP: "Signed up",
  USER_SIGNIN: "Signed in",
  USER_SIGNIN_PIN: "Signed in with PIN",
  SIGNIN_OTP_SENT: "Sign-in code sent",
  USER_SIGNOUT: "Signed out",
  DEVICE_SIGNOUT: "Signed out a device",
  ALL_DEVICES_SIGNOUT: "Signed out all devices",
  PIN_CREATED: "PIN created",
  PIN_CHANGED: "PIN changed",
  PIN_RESET_REQUESTED: "PIN reset requested",
  PIN_RESET_COMPLETED: "PIN reset completed",
  PASSWORD_CHANGED: "Password changed",
  PASSWORD_RESET_REQUESTED: "Password reset requested",
  PASSWORD_RESET_COMPLETED: "Password reset completed",
  ACCOUNT_DELETED: "Account deleted",
  PHONE_VERIFIED: "Phone verified",
  KYC_VERIFIED: "KYC verified",
  KYC_FAILED: "KYC failed",
  VIRTUAL_ACCOUNT_CREATED: "Virtual account created",
  PAYOUT_ACCOUNT_ADDED: "Payout account added",
  CRYPTO_WALLET_CREATED: "Crypto wallet created",
  FIAT_DEPOSIT_RECEIVED: "Fiat deposit received",
  CRYPTO_DEPOSIT_RECEIVED: "Crypto deposit received",
  FIAT_WITHDRAWAL_REQUESTED: "Fiat withdrawal requested",
  FIAT_TRANSFER_SENT: "Sent to member",
  CRYPTO_WITHDRAWAL_REQUESTED: "Crypto withdrawal requested",
  CRYPTO_BUY_PLACED: "Crypto buy placed",
  CRYPTO_SELL_PLACED: "Crypto sell placed",
};

export const ACTIVITY_GROUPS = {
  signins: ["USER_SIGNIN", "USER_SIGNIN_PIN"],
  kyc: ["KYC_VERIFIED", "KYC_FAILED"],
  phone: ["PHONE_VERIFIED"],
  security: [
    "SIGNIN_OTP_SENT",
    "USER_SIGNOUT",
    "DEVICE_SIGNOUT",
    "ALL_DEVICES_SIGNOUT",
    "PIN_CREATED",
    "PIN_CHANGED",
    "PIN_RESET_REQUESTED",
    "PIN_RESET_COMPLETED",
    "PASSWORD_CHANGED",
    "PASSWORD_RESET_REQUESTED",
    "PASSWORD_RESET_COMPLETED",
    "ACCOUNT_DELETED",
  ],
} as const;

export const ACTIVITY_TABS = [
  { value: "signups", label: "Sign-ups", hasAsset: false },
  { value: "signins", label: "Sign-ins", hasAsset: false },
  { value: "deposits", label: "Deposits", hasAsset: true },
  { value: "withdrawals", label: "Withdrawals", hasAsset: true },
  { value: "trades", label: "Trades", hasAsset: false },
  { value: "kyc", label: "KYC", hasAsset: false },
  { value: "phone", label: "Phone verification", hasAsset: false },
  { value: "wallets", label: "Wallets", hasAsset: true },
  { value: "security", label: "Security", hasAsset: false },
  { value: "all", label: "All activity", hasAsset: false },
] as const;

export type ActivityTab = (typeof ACTIVITY_TABS)[number]["value"];
export const ACTIVITY_TAB_VALUES = ACTIVITY_TABS.map((t) => t.value) as [ActivityTab, ...ActivityTab[]];

/** Admin console actions written to `admin_audit_logs`. */
export const ADMIN_AUDIT_ACTIONS = {
  LOGIN: "auth.login",
  LOGOUT: "auth.logout",
  CUSTOMER_UPDATE: "customer.update",
  TEAM_INVITE: "team.invite",
  TEAM_INVITE_RESEND: "team.invite_resend",
  TEAM_DISABLE: "team.disable",
  TEAM_ENABLE: "team.enable",
  INTEGRATIONS_UPDATE: "integrations.update",
  SETTINGS_UPDATE: "settings.update",
  ASSET_CREATE: "tradeable_asset.create",
  ASSET_UPDATE: "tradeable_asset.update",
  ASSET_DELETE: "tradeable_asset.delete",
  CURRENCY_IMPORT: "currency.import",
  CURRENCY_UPDATE: "currency.update",
  KYC_TIER_UPDATE: "kyc_tier.update",
  RATE_SYNC: "exchange_rate.sync",
  MARKET_PRICE_SYNC: "market_price.sync",
  YELLOWCARD_DIRECTORY_SYNC: "yellowcard_directory.sync",
  YELLOWCARD_ROUTING_UPDATE: "yellowcard_routing.update",
} as const;

export const ADMIN_AUDIT_LABELS: Record<string, string> = {
  [ADMIN_AUDIT_ACTIONS.LOGIN]: "Signed in",
  [ADMIN_AUDIT_ACTIONS.LOGOUT]: "Signed out",
  [ADMIN_AUDIT_ACTIONS.CUSTOMER_UPDATE]: "Updated customer",
  [ADMIN_AUDIT_ACTIONS.TEAM_INVITE]: "Invited admin",
  [ADMIN_AUDIT_ACTIONS.TEAM_INVITE_RESEND]: "Resent invite",
  [ADMIN_AUDIT_ACTIONS.TEAM_DISABLE]: "Disabled admin",
  [ADMIN_AUDIT_ACTIONS.TEAM_ENABLE]: "Enabled admin",
  [ADMIN_AUDIT_ACTIONS.INTEGRATIONS_UPDATE]: "Updated API keys",
  [ADMIN_AUDIT_ACTIONS.SETTINGS_UPDATE]: "Updated platform settings",
  [ADMIN_AUDIT_ACTIONS.ASSET_CREATE]: "Added tradeable asset",
  [ADMIN_AUDIT_ACTIONS.ASSET_UPDATE]: "Updated tradeable asset",
  [ADMIN_AUDIT_ACTIONS.ASSET_DELETE]: "Deleted tradeable asset",
  [ADMIN_AUDIT_ACTIONS.CURRENCY_IMPORT]: "Imported default countries",
  [ADMIN_AUDIT_ACTIONS.CURRENCY_UPDATE]: "Updated country / currency",
  [ADMIN_AUDIT_ACTIONS.KYC_TIER_UPDATE]: "Updated KYC tier",
  [ADMIN_AUDIT_ACTIONS.RATE_SYNC]: "Synced exchange rate",
  [ADMIN_AUDIT_ACTIONS.MARKET_PRICE_SYNC]: "Synced market prices",
  [ADMIN_AUDIT_ACTIONS.YELLOWCARD_DIRECTORY_SYNC]: "Synced Yellow Card directory",
  [ADMIN_AUDIT_ACTIONS.YELLOWCARD_ROUTING_UPDATE]: "Updated Yellow Card routing",
};
