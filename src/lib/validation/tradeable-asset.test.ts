import { describe, expect, it } from "vitest";
import { EMPTY_ASSET, tradeableAssetSchema } from "./tradeable-asset";

const valid = {
  ...EMPTY_ASSET,
  symbol: " usdt ",
  name: "Tether",
  blockchains: [
    { blockchain: "TRON", displayName: "TRC20", isActive: true },
    { blockchain: "ethereum", displayName: "ERC20", isActive: false },
  ],
};

describe("tradeableAssetSchema", () => {
  it("normalises symbol and chain slugs", () => {
    const result = tradeableAssetSchema.parse(valid);
    expect(result.symbol).toBe("USDT");
    expect(result.blockchains.map((c) => c.blockchain)).toEqual(["tron", "ethereum"]);
  });

  it("rejects duplicate blockchains", () => {
    const result = tradeableAssetSchema.safeParse({
      ...valid,
      blockchains: [
        { blockchain: "tron", displayName: "TRC20", isActive: true },
        { blockchain: "TRON", displayName: "Tron", isActive: true },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid symbols, slugs and logo URLs", () => {
    expect(tradeableAssetSchema.safeParse({ ...valid, symbol: "US DT" }).success).toBe(false);
    expect(
      tradeableAssetSchema.safeParse({
        ...valid,
        blockchains: [{ blockchain: "bnb chain", displayName: "BEP20", isActive: true }],
      }).success,
    ).toBe(false);
    expect(tradeableAssetSchema.safeParse({ ...valid, logoUrl: "not-a-url" }).success).toBe(false);
  });

  it("allows partial updates such as toggling buy", () => {
    expect(tradeableAssetSchema.partial().parse({ buyEnabled: false })).toEqual({ buyEnabled: false });
  });
});
