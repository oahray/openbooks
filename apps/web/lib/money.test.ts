import { describe, expect, it } from "vitest";
import { CURRENCIES, money } from "./money";

describe("money", () => {
  it("converts decimal values to integer cents", () => {
    expect(money.toCents(12.34)).toBe(1234);
    expect(money.toCents(10.005)).toBe(1001);
  });

  it("converts cents back to decimal values", () => {
    expect(money.fromCents(1234)).toBe(12.34);
  });

  it("formats NGN with the naira symbol", () => {
    expect(money.format(123456, "NGN")).toBe("₦1234.56");
  });

  it("falls back when Intl cannot format a currency", () => {
    expect(money.format(123456, "NOT_A_CURRENCY")).toBe(
      "1234.56 NOT_A_CURRENCY"
    );
  });

  it("keeps supported currencies explicit", () => {
    expect(CURRENCIES).toContain("NGN");
    expect(CURRENCIES).toContain("USD");
  });
});
