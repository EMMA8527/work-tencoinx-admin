import { createHash, createHmac } from "node:crypto";
import { ApiError } from "@/lib/api/errors";
import { getPlatformSettings } from "@/lib/services/platform";

const DEFAULT_BASE_URL = "https://sandbox.api.yellowcard.io";

export type YellowCardRate = {
  code: string;
  buy: number;
  sell: number;
  locale?: string;
  rateId?: string;
  updatedAt?: number | string;
};

/** YcHmacV1: base64 HMAC-SHA256 over timestamp, path (without query), method and the base64 SHA-256 of the body. */
function authHeaders(apiKey: string, secretKey: string, method: string, path: string, body?: unknown) {
  const timestamp = new Date().toISOString();
  const hmac = createHmac("sha256", secretKey)
    .update(timestamp, "utf8")
    .update(path.split("?")[0], "utf8")
    .update(method.toUpperCase(), "utf8");
  if (body !== undefined) {
    hmac.update(createHash("sha256").update(JSON.stringify(body)).digest("base64"));
  }
  return {
    "X-YC-Timestamp": timestamp,
    Authorization: `YcHmacV1 ${apiKey}:${hmac.digest("base64")}`,
  };
}

/** Partner buy / sell rates (local units per 1 USD) for one currency, using the keys on the Integrations page. */
export async function fetchYellowCardRates(currency: string): Promise<YellowCardRate[]> {
  const settings = await getPlatformSettings();
  const apiKey = settings.yellowcardApiKey?.trim();
  const secretKey = settings.yellowcardSecretKey?.trim();
  if (!apiKey || !secretKey) {
    throw ApiError.badRequest("Yellow Card API keys are not configured. Add them on the Integrations page.");
  }

  const baseUrl = (settings.yellowcardBaseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/$/, "");
  const path = `/business/rates?currency=${encodeURIComponent(currency)}`;

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${path}`, {
      headers: authHeaders(apiKey, secretKey, "GET", path),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    console.error("[yellowcard] rates request failed", error);
    throw new ApiError(502, "Could not reach Yellow Card. Try again shortly.");
  }

  const body = (await res.json().catch(() => ({}))) as {
    rates?: YellowCardRate[];
    data?: { rates?: YellowCardRate[] };
    message?: string;
  };
  if (!res.ok) {
    throw new ApiError(502, `Yellow Card rejected the request: ${body.message || res.status}`);
  }

  const rates = body.rates ?? body.data?.rates;
  if (!Array.isArray(rates)) throw new ApiError(502, "Yellow Card returned no rates");
  return rates;
}
