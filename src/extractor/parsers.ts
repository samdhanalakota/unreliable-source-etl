import csv from "csv-parser";
import { Readable } from "stream";
import type { RawDataRow } from "../types/types.js";

const updateNestedProperty = (
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
): void => {
  const keys = path.split(".");
  if (keys.length === 0) return;

  let dummy: Record<string, unknown> = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!key) continue;

    if (!dummy[key] || typeof dummy[key] !== "object") {
      dummy[key] = {};
    }
    dummy = dummy[key] as Record<string, unknown>;
  }

  const lastKey = keys[keys.length - 1];
  if (lastKey) {
    dummy[lastKey] = value;
  }
};

// Convert flattened fields to nested object
// CSV parser reads the data like "provider_metadata.node_id" as flat structures instead nested objects
const transformFlatToNestedObject = (results: RawDataRow[]): RawDataRow[] => {
  return results.map((row) => {
    const dummy: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(row)) {
      if (key.includes(".")) {
        updateNestedProperty(dummy, key, value);
      } else {
        dummy[key] = value;
      }
    }

    return dummy as RawDataRow;
  });
};

export const parseCsv = (csvText: string): Promise<RawDataRow[]> =>
  new Promise((resolve, reject) => {
    const results: RawDataRow[] = [];

    Readable.from(csvText)
      .pipe(csv())
      .on("data", (row) => results.push(row))
      .on("end", () => {
        const transformed = transformFlatToNestedObject(results);
        resolve(transformed);
      })
      .on("error", reject);
  });
