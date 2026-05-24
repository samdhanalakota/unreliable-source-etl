import { describe, it, expect } from "vitest";
import {
  parsePrice,
  parseTags,
  parseStatus,
  parseEmail,
  parseCountryCode
} from "./parsers.js";

describe("parsePrice", () => {
  it("should handle numeric values", () => {
    expect(parsePrice(123.45)).toBe(123.45);
    expect(parsePrice(0.01)).toBe(0.01);
  });

  it("should parse comma-formatted strings", () => {
    expect(parsePrice("1,234.56")).toBe(1234.56);
    expect(parsePrice("1,000,000.99")).toBe(1000000.99);
  });

  it("should reject negative or zero prices", () => {
    expect(() => parsePrice(-10)).toThrow("Invalid price");
    expect(() => parsePrice(0)).toThrow("Invalid price");
    expect(() => parsePrice("-100")).toThrow("Invalid price");
  });

  it("should reject non-numeric strings", () => {
    expect(() => parsePrice("abc")).toThrow("Invalid price");
    expect(() => parsePrice("")).toThrow("Invalid price");
  });
});

describe("parseTags", () => {
  it("should handle arrays", () => {
    expect(parseTags(["tag1", "tag2"])).toEqual(["tag1", "tag2"]);
  });

  it("should handle stringified arrays", () => {
    expect(parseTags('["Refined","Intelligent","Licensed"]')).toEqual([
      "Refined",
      "Intelligent",
      "Licensed",
    ]);
  });

  it("should parse comma-separated strings", () => {
    expect(parseTags("Refined, Intelligent, Licensed")).toEqual([
      "Refined",
      "Intelligent",
      "Licensed",
    ]);
  });

  it("should handle empty/falsy values", () => {
    expect(parseTags(null)).toEqual([]);
    expect(parseTags(undefined)).toEqual([]);
    expect(parseTags("")).toEqual([]);
  });
});

describe("parseStatus", () => {
  it('should map 1/"1"/"active" to "active"', () => {
    expect(parseStatus(1)).toBe("active");
    expect(parseStatus("1")).toBe("active");
    expect(parseStatus("active")).toBe("active");
    expect(parseStatus("Active")).toBe("active");
  });

  it('should map 0/"0"/"inactive" to "inactive"', () => {
    expect(parseStatus(0)).toBe("inactive");
    expect(parseStatus("0")).toBe("inactive");
    expect(parseStatus("inactive")).toBe("inactive");
    expect(parseStatus("InActive")).toBe("inactive");
  });

  it('should handle "suspended"', () => {
    expect(parseStatus("suspended")).toBe("suspended");
    expect(parseStatus("Suspended")).toBe("suspended");
  });

  it("should return null for invalid values", () => {
    expect(parseStatus("invalid")).toBe(null);
    expect(parseStatus(2)).toBe(null);
    expect(parseStatus(null)).toBe(null);
  });
});

describe("parseEmail", () => {
  it("should validate correct emails", () => {
    expect(parseEmail("test@example.com")).toBe("test@example.com");
    expect(parseEmail("user.name+tag@domain.co.uk")).toBe(
      "user.name+tag@domain.co.uk",
    );
  });

  it("should reject invalid emails", () => {
    expect(parseEmail("notanemail")).toBe(null);
    expect(parseEmail("missing@domain")).toBe(null);
    expect(parseEmail("happilyrelieve")).toBe(null);
  });

  it("should return null for invalid values", () => {
    expect(parseEmail(null)).toBe(null);
    expect(parseEmail(undefined)).toBe(null);
    expect(parseEmail("")).toBe(null);
  });
});

describe("parseCountryCode", () => {
  it("should validate 2 letter codes", () => {
    expect(parseCountryCode("US")).toBe("US");
    expect(parseCountryCode("us")).toBe("US");
    expect(parseCountryCode("GB")).toBe("GB");
  });

  it("should reject invalid codes", () => {
    expect(parseCountryCode("USA")).toBe(null); // 3 letters
    expect(parseCountryCode("1A")).toBe(null); // contains number
  });

  it("should return null for invalid values", () => {
    expect(parseCountryCode(null)).toBe(null);
    expect(parseCountryCode(undefined)).toBe(null);
  });
});
