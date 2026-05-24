import { describe, it, expect } from "vitest";
import { calculateBackoff, parseRetryAfter } from "./retry.js";

describe("calculateBackoff", () => {
  it("should increase exponentially", () => {
    expect(calculateBackoff(0)).toBe(1000);
    expect(calculateBackoff(1)).toBe(2000);
  });

  it("should not exceed more than 30 seconds", () => {
    expect(calculateBackoff(10)).toBe(30000);
    expect(calculateBackoff(20)).toBe(30000);
  });
});

describe("parseRetryAfter", () => {
  it("should parse seconds as number", () => {
    expect(parseRetryAfter("1")).toBe(1000);
    expect(parseRetryAfter("2")).toBe(2000);
  });

  it("should handle invalid values", () => {
    expect(parseRetryAfter("invalid")).toBe(null);
    expect(parseRetryAfter("some-value")).toBe(null);
  });

  it("should handle HTTP date format", () => {
    const futureDate = new Date(Date.now() + 2000).toUTCString();
    const result = parseRetryAfter(futureDate);

    expect(result).toBeGreaterThan(1000);
    expect(result).toBeLessThan(2500);
  });
});
