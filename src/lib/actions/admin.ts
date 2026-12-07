"use server";

import { callApi } from "@/lib/api/action";
import type { ApiData } from "@/lib/api/types";
import type { searchCustomersAndTransactions } from "@/lib/services/search";
import type { inviteAdmin, setAdminEnabled } from "@/lib/services/team";
import type { PlatformFeeField, updatePlatformControls } from "@/lib/services/platform";
import type { createTradeableAsset } from "@/lib/services/tradeable-assets";
import type { importDefaultCurrencies, syncCurrencyRate } from "@/lib/services/currencies";
import type { syncMarketPrices } from "@/lib/services/market-prices";

import type { TradeableAssetInput } from "@/lib/validation/tradeable-asset";
import type { FiatCurrencyInput, KycTierInput } from "@/lib/validation/currency";
import type { YellowCardRoutingInput } from "@/lib/validation/yellowcard-reference";

export async function searchAction(q: string) {
  return callApi<ApiData<typeof searchCustomersAndTransactions>>("/search", { query: { q } });
}

export async function updateCustomerControlsAction(
  customerId: string,
  body: { accountStatus?: string; features?: Record<string, boolean>; kycLevel?: number },
) {
  return callApi(`/customers/${encodeURIComponent(customerId)}/controls`, { method: "PATCH", body });
}

export async function inviteAdminAction(input: { name: string; email: string; roleId: string }) {
  return callApi<ApiData<typeof inviteAdmin>>("/team/invite", { method: "POST", body: input });
}

export async function setAdminEnabledAction(id: string, enabled: boolean, reason?: string) {
  return callApi<ApiData<typeof setAdminEnabled>>(`/team/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { enabled, reason },
  });
}

export async function resendInviteAction(id: string) {
  return callApi(`/team/${encodeURIComponent(id)}/resend-invite`, { method: "POST" });
}

export async function updateApiKeysAction(values: Record<string, string>) {
  return callApi("/integrations", { method: "PATCH", body: { values } });
}

export async function createTradeableAssetAction(input: TradeableAssetInput) {
  return callApi<ApiData<typeof createTradeableAsset>>("/tradeable-assets", { method: "POST", body: input });
}

export async function updateTradeableAssetAction(id: string, input: Partial<TradeableAssetInput>) {
  return callApi(`/tradeable-assets/${encodeURIComponent(id)}`, { method: "PATCH", body: input });
}

export async function deleteTradeableAssetAction(id: string) {
  return callApi(`/tradeable-assets/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function updateSettingsAction(body: {
  features?: Record<string, boolean>;
  maintenanceMode?: boolean;
  maintenanceMessage?: string;
  limits?: Record<string, number>;
  fees?: Partial<Record<PlatformFeeField, number>>;
}) {
  return callApi<ApiData<typeof updatePlatformControls>>("/settings", { method: "PATCH", body });
}

export async function importDefaultCurrenciesAction() {
  return callApi<ApiData<typeof importDefaultCurrencies>>("/currencies/import", { method: "POST" });
}

export async function updateCurrencyAction(id: string, input: FiatCurrencyInput) {
  return callApi(`/currencies/${encodeURIComponent(id)}`, { method: "PATCH", body: input });
}

export async function syncCurrencyRateAction(id: string) {
  return callApi<ApiData<typeof syncCurrencyRate>>(`/currencies/${encodeURIComponent(id)}/sync-rate`, {
    method: "POST",
  });
}

export async function syncMarketPricesAction() {
  return callApi<ApiData<typeof syncMarketPrices>>("/market-prices", { method: "POST" });
}

export async function updateKycTierAction(id: string, input: KycTierInput) {
  return callApi(`/kyc-tiers/${encodeURIComponent(id)}`, { method: "PATCH", body: input });
}
