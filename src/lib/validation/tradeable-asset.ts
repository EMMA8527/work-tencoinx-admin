import { z } from "zod";

export const tradeableBlockchainSchema = z.object({
  blockchain: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-_]+$/, "Chain slug may only contain letters, numbers, - and _"),
  displayName: z.string().trim().min(1, "Enter a network display name").max(40),
  isActive: z.boolean(),
});

export const tradeableAssetSchema = z.object({
  symbol: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{1,15}$/, "Symbol must be 1–15 letters or numbers"),
  name: z.string().trim().min(1, "Enter the token name").max(60),
  decimals: z.number().int().min(0).max(36),
  logoUrl: z.union([z.literal(""), z.string().trim().url("Logo URL must be a valid URL")]),
  buyEnabled: z.boolean(),
  sellEnabled: z.boolean(),
  sortOrder: z.number().int(),
  blockchains: z
    .array(tradeableBlockchainSchema)
    .refine(
      (chains) => new Set(chains.map((c) => c.blockchain)).size === chains.length,
      "Each blockchain can only be added once",
    ),
});

export type TradeableAssetInput = z.infer<typeof tradeableAssetSchema>;
export type TradeableBlockchainInput = z.infer<typeof tradeableBlockchainSchema>;

export const EMPTY_CHAIN: TradeableBlockchainInput = { blockchain: "", displayName: "", isActive: true };

export const EMPTY_ASSET: TradeableAssetInput = {
  symbol: "",
  name: "",
  decimals: 6,
  logoUrl: "",
  buyEnabled: true,
  sellEnabled: true,
  sortOrder: 0,
  blockchains: [{ ...EMPTY_CHAIN }],
};
