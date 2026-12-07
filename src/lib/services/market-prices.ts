import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import type { Prisma } from "@prisma/client";

const QUOTE_CURRENCY = "USD";
const SYNC_LIMIT = 100;
const CMC_LISTINGS_URL =
  "https://pro-api.coinmarketcap.com/public-api/v3/cryptocurrency/listings/latest";

export interface MarketDataItem {
  id: number;
  cmcId: number;
  rank: number;
  cmc_rank: number;
  symbol: string;
  baseCoin: string;
  quoteCoin: string;
  name: string;
  logo: string;
  price: number;
  change24h: number;
  percent_change_24h: number;
  percent_change_1h: number;
  percent_change_7d: number;
  volume24h: number;
  marketCap: number;
  circulatingSupply: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  formattedPrice: string;
  status: string;
}

interface CmcQuote {
  symbol?: string;
  price?: number;
  percent_change_24h?: number;
  percent_change_1h?: number;
  percent_change_7d?: number;
  volume_24h?: number;
  market_cap?: number;
}

interface CmcListing {
  id?: number;
  cmc_rank?: number;
  symbol?: string;
  name?: string;
  quote?: CmcQuote[];
  circulating_supply?: number | null;
  total_supply?: number | null;
  max_supply?: number | null;
}

function requiredFiniteNumber(value: number | undefined, field: string) {
  if (value === undefined || !Number.isFinite(value)) {
    throw new ApiError(502, `CoinMarketCap returned an invalid ${field}`);
  }
  return value;
}

function nullableFiniteNumber(value: number | null | undefined, field: string) {
  if (value == null) return null;
  if (!Number.isFinite(value)) throw new ApiError(502, `CoinMarketCap returned an invalid ${field}`);
  return value;
}

function toMarketDataItem(coin: CmcListing): MarketDataItem {
  const symbol = coin.symbol?.trim().toUpperCase();
  const name = coin.name?.trim();
  const quote = coin.quote?.find((item) => item.symbol?.toUpperCase() === QUOTE_CURRENCY) ?? coin.quote?.[0];
  if (!symbol || !name || !quote) {
    throw new ApiError(502, "CoinMarketCap returned an incomplete market listing");
  }

  const cmcId = requiredFiniteNumber(coin.id, "coin id");
  const rank = requiredFiniteNumber(coin.cmc_rank, "coin rank");
  if (!Number.isInteger(cmcId) || !Number.isInteger(rank)) {
    throw new ApiError(502, "CoinMarketCap returned an invalid coin id or rank");
  }

  const price = requiredFiniteNumber(quote.price, "price");
  const change24h = requiredFiniteNumber(quote.percent_change_24h, "24-hour change");
  const formattedPrice =
    price < 1
      ? price.toFixed(4)
      : price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return {
    id: cmcId,
    cmcId,
    rank,
    cmc_rank: rank,
    symbol,
    baseCoin: symbol,
    quoteCoin: QUOTE_CURRENCY,
    name,
    logo: `https://s2.coinmarketcap.com/static/img/coins/64x64/${cmcId}.png`,
    price,
    change24h,
    percent_change_24h: change24h,
    percent_change_1h: requiredFiniteNumber(quote.percent_change_1h, "1-hour change"),
    percent_change_7d: requiredFiniteNumber(quote.percent_change_7d, "7-day change"),
    volume24h: requiredFiniteNumber(quote.volume_24h, "24-hour volume"),
    marketCap: requiredFiniteNumber(quote.market_cap, "market cap"),
    circulatingSupply: nullableFiniteNumber(coin.circulating_supply, "circulating supply"),
    totalSupply: nullableFiniteNumber(coin.total_supply, "total supply"),
    maxSupply: nullableFiniteNumber(coin.max_supply, "maximum supply"),
    formattedPrice: `$${formattedPrice}`,
    status: "online",
  };
}

function isMarketDataItem(value: unknown): value is MarketDataItem {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "number" &&
    typeof item.cmcId === "number" &&
    typeof item.rank === "number" &&
    typeof item.cmc_rank === "number" &&
    typeof item.symbol === "string" &&
    typeof item.baseCoin === "string" &&
    typeof item.quoteCoin === "string" &&
    typeof item.name === "string" &&
    typeof item.logo === "string" &&
    typeof item.price === "number" &&
    typeof item.change24h === "number" &&
    typeof item.percent_change_24h === "number" &&
    typeof item.percent_change_1h === "number" &&
    typeof item.percent_change_7d === "number" &&
    typeof item.volume24h === "number" &&
    typeof item.marketCap === "number" &&
    (item.circulatingSupply === null || typeof item.circulatingSupply === "number") &&
    (item.totalSupply === null || typeof item.totalSupply === "number") &&
    (item.maxSupply === null || typeof item.maxSupply === "number") &&
    typeof item.formattedPrice === "string" &&
    typeof item.status === "string"
  );
}

function isMarketData(value: unknown): value is MarketDataItem[] {
  return Array.isArray(value) && value.every(isMarketDataItem);
}

export async function getMarketPriceOverview() {
  const latest = await prisma.markets.findFirst({
    where: { currency: QUOTE_CURRENCY, isCryptoToFiatPrice: true },
    orderBy: { createdAt: "desc" },
  });
  const data = latest?.data ?? null;
  if (latest && !isMarketData(data)) {
    throw new ApiError(500, "Latest indexed market data is invalid. Sync prices again.");
  }
  const prices = isMarketData(data) ? data : [];

  return {
    quoteCurrency: QUOTE_CURRENCY,
    total: prices.length,
    syncedAt: latest?.createdAt ?? null,
    prices,
  };
}

export async function syncMarketPrices() {
  const url = new URL(CMC_LISTINGS_URL);
  url.searchParams.set("start", "1");
  url.searchParams.set("limit", String(SYNC_LIMIT));
  url.searchParams.set("convert", QUOTE_CURRENCY);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "TenCoinx/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError(502, "Could not connect to CoinMarketCap to sync market prices");
  }

  if (!response.ok) {
    throw new ApiError(502, `CoinMarketCap market-price sync failed (HTTP ${response.status})`);
  }

  let payload: { data?: unknown };
  try {
    payload = (await response.json()) as { data?: unknown };
  } catch {
    throw new ApiError(502, "CoinMarketCap returned an invalid market-price response");
  }

  if (!Array.isArray(payload.data) || payload.data.length === 0) {
    throw new ApiError(502, "CoinMarketCap returned no market prices to sync");
  }

  const prices = (payload.data as CmcListing[]).map(toMarketDataItem);
  const indexedData: Prisma.InputJsonArray = prices.map((price) => ({
    id: price.id,
    cmcId: price.cmcId,
    rank: price.rank,
    cmc_rank: price.cmc_rank,
    symbol: price.symbol,
    baseCoin: price.baseCoin,
    quoteCoin: price.quoteCoin,
    name: price.name,
    logo: price.logo,
    price: price.price,
    change24h: price.change24h,
    percent_change_24h: price.percent_change_24h,
    percent_change_1h: price.percent_change_1h,
    percent_change_7d: price.percent_change_7d,
    volume24h: price.volume24h,
    marketCap: price.marketCap,
    circulatingSupply: price.circulatingSupply,
    totalSupply: price.totalSupply,
    maxSupply: price.maxSupply,
    formattedPrice: price.formattedPrice,
    status: price.status,
  }));
  const snapshot = await prisma.markets.create({
    data: {
      currency: QUOTE_CURRENCY,
      isCryptoToFiatPrice: true,
      data: indexedData,
    },
  });

  return { count: prices.length, quoteCurrency: QUOTE_CURRENCY, syncedAt: snapshot.createdAt };
}
