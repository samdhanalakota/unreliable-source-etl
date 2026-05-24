import { describe, beforeAll, afterAll, it, expect } from "vitest";
import {
  AppDataSource,
  initializeDBConnection,
  closeDBConnection,
} from "./data-source.js";
import { loadDataRecords } from "./loader.js";
import { Record } from "./Record.js";
import type { CleanDataRow } from "../types/types.js";

const TEST_RECOD: CleanDataRow = {
  id: "fb9220d9-b0fd-4322-8486-492457c38909",
  name: "Schowalter, Haag and Boyle",
  currency: "PLN",
  price: 122,
  website: "https://far-flung-petticoat.com",
  last_updated: new Date(),
  category: "Garden",
  commission_rate: 0.8205,
  status: "active",
  contact_email: "happilyrelieve@gmail.com",
  tags: ["Refined", "Intelligent", "Licensed"],
  country_code: "US",
  created_at: new Date(),
  provider_metadata: {
    node_id: "e4h9VODS",
    checksum: "b4dbbd6259bc0b9427e7bf7ff5a660db16d53af5",
  },
};

describe("loadData", () => {
  beforeAll(async () => {
    await initializeDBConnection();
    // Clears data
    await AppDataSource.getRepository(Record).clear();
  });

  afterAll(async () => {
    await closeDBConnection();
  });

  it("should load data into the database", async () => {
    await loadDataRecords([TEST_RECOD]);
    const count = await AppDataSource.getRepository(Record).count();
    expect(count).toBe(1);
  });

  it("should skip duplicate records on second load - Idempotency test", async () => {
    await loadDataRecords([TEST_RECOD]);
    const count = await AppDataSource.getRepository(Record).count();
    expect(count).toBe(1);

    // Second load; should be skipped
    await loadDataRecords([TEST_RECOD]);
    const count2 = await AppDataSource.getRepository(Record).count();
    expect(count2).toBe(1);

    // Clean up
    await AppDataSource.getRepository(Record).delete({ id: TEST_RECOD.id });
  });
});
