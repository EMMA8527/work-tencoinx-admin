import { describe, expect, it } from "vitest";
import { assertSameCurrency, calculateFee, formatMoney, fromMinorUnits, toMinorUnits } from "./index";

describe("money helpers", () => {
  it("converts to and from minor units", () => {
    expect(toMinorUnits(12.34, "USD")).toBe(1234);
    expect(fromMinorUnits(1234, "USD")).toBe(12.34);
    expect(toMinorUnits(1000, "NGN")).toBe(100000);
  });

  it("calculates fees with min and max bounds", () => {
    const fee = calculateFee({
      amountMinor: 100_000,
      fixedFeeMinor: 100,
      percentageBps: 100,
      minFeeMinor: 150,
      maxFeeMinor: 500,
    });
    expect(fee).toBe(500);
  });

  it("formats money", () => {
    expect(formatMoney(1_500_000_00, "USD", { compact: true })).toContain("M");
    expect(formatMoney(250_00, "USD")).toContain("250");
  });

  it("rejects currency mixing", () => {
    expect(() => assertSameCurrency("NGN", "USD")).toThrow(/Currency mismatch/);
  });
});
