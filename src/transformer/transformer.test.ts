import { describe, it, expect } from "vitest";
import { RawDataRow } from "../types/types.js";
import { transformData } from "./transformer.js";

const VALID_TEST_DATA: RawDataRow[] = [
  {
    id: "123",
    name: "Test Product",
    currency: "USD",
    price: "100.50",
    website: "https://example.com",
    last_updated: new Date().toISOString(),
    category: "Electronics",
    commission_rate: 0.15,
    status: "active",
    contact_email: "test@example.com",
    tags: "tag1, tag2",
    country_code: "US",
    created_at: new Date().toISOString(),
    provider_metadata: {
      node_id: "node123",
      checksum: "abc123",
    },
  },
];

const INVALID_TEST_DATA = [
  {
    id: "1",
    name: "Valid",
    currency: "USD",
    price: "50",
    website: null,
    last_updated: new Date().toISOString(),
    category: null,
    commission_rate: null,
    status: null,
    contact_email: null,
    tags: [],
    country_code: null,
    created_at: null,
    provider_metadata: { node_id: "n1", checksum: "c1" },
  },
  { id: "2" } as any, // invalid & missing required fields
];

describe("transformData", () => {
  it("should transform valid records", () => {
    const results = transformData(VALID_TEST_DATA);

    expect(results).toHaveLength(1);
    expect(results[0]?.id).toBe("123");
    expect(results[0]?.price).toBe(100.5);
    expect(results[0]?.tags).toEqual(["tag1", "tag2"]);
  });
});

it("should skip invalid records", () => {
  const results = transformData(INVALID_TEST_DATA);

  expect(results).toHaveLength(1);
  expect(results[0]?.id).toBe("1");
});
