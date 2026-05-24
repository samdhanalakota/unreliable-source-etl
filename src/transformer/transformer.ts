import { CleanDataRow, RawDataRow } from "../types/types.js";
import { createCleanSchema } from "./schema.js";
import { logger } from "../utils/logger.js";

// Takes the raw data list, transforms it to the clean data list
export const transformData = (rawData: RawDataRow[]): CleanDataRow[] => {
  const cleanDataRow: CleanDataRow[] = [];
  let skipped = 0;

  for (const row of rawData) {
    try {
      const cleanRow = createCleanSchema.parse(row);
      cleanDataRow.push(cleanRow);
    } catch (err) {
      skipped++;
      // Only logging the first 10 skipped records
      if (skipped <= 10) {
        logger.warn(
          { id: row.id, error: (err as Error).message },
          "Skipped invalid record",
        );
      }
    }
  }

  const skipRatePercentage = `${(skipped / rawData.length) * 100}%`;

  logger.info(
    {
      total: rawData.length,
      cleanRecords: cleanDataRow.length,
      skippedRecords: skipped,
      skipRatePercentage,
    },
    "Processed Transformation",
  );

  return cleanDataRow;
};
