import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api/errors";
import { pageWindow } from "@/lib/api/pagination";
import type { TradeableAssetInput } from "@/lib/validation/tradeable-asset";

/** Stats cover every asset, not just the page. */
export async function listTradeableAssets(f: { q?: string; page: number; pageSize: number }) {
  const q = f.q?.trim();
  const where: Prisma.TradeableAssetWhereInput = q
    ? {
      OR: [
        { symbol: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
      ],
    }
    : {};

  const [items, total, all] = await Promise.all([
    prisma.tradeableAsset.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { symbol: "asc" }],
      ...pageWindow(f.page, f.pageSize),
    }),
    prisma.tradeableAsset.count({ where }),
    prisma.tradeableAsset.findMany({ select: { buyEnabled: true, sellEnabled: true, blockchains: true } }),
  ]);

  return {
    items,
    total,
    page: f.page,
    pageSize: f.pageSize,
    stats: {
      assets: all.length,
      buyEnabled: all.filter((a) => a.buyEnabled).length,
      sellEnabled: all.filter((a) => a.sellEnabled).length,
      activeChains: all.reduce((sum, a) => sum + a.blockchains.filter((c) => c.isActive).length, 0),
    },
  };
}

export async function getTradeableAsset(id: string) {
  const asset = await prisma.tradeableAsset.findUnique({ where: { id } });
  if (!asset) throw ApiError.notFound("Asset not found");
  return asset;
}

async function assertSymbolAvailable(symbol: string, exceptId?: string) {
  const existing = await prisma.tradeableAsset.findUnique({ where: { symbol }, select: { id: true } });
  if (existing && existing.id !== exceptId) throw ApiError.conflict(`${symbol} already exists`);
}

export async function createTradeableAsset(input: TradeableAssetInput, modifiedBy: string) {
  await assertSymbolAvailable(input.symbol);
  const asset = await prisma.tradeableAsset.create({
    data: { ...input, logoUrl: input.logoUrl || null, modifiedBy },
  });
  return { id: asset.id };
}

export async function updateTradeableAsset(id: string, input: Partial<TradeableAssetInput>, modifiedBy: string) {
  await getTradeableAsset(id);
  if (input.symbol) await assertSymbolAvailable(input.symbol, id);

  const { blockchains, logoUrl, ...rest } = input;
  await prisma.tradeableAsset.update({
    where: { id },
    data: {
      ...rest,
      ...(logoUrl !== undefined ? { logoUrl: logoUrl || null } : {}),
      ...(blockchains ? { blockchains: { set: blockchains } } : {}),
      modifiedBy,
    },
  });
}

export async function deleteTradeableAsset(id: string) {
  const asset = await getTradeableAsset(id);
  await prisma.tradeableAsset.delete({ where: { id } });
  return { symbol: asset.symbol };
}
