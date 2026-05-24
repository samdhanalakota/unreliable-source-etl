import { AppDataSource } from "./data-source.js";
import { Record } from "./Record.js";
import type { CleanDataRow } from "../types/types.js";
import { logger } from "../utils/logger.js";

export const loadDataRecords = async (
  cleanDataRecords: CleanDataRow[],
): Promise<void> => {
  const repo = AppDataSource.getRepository(Record);

  logger.info({ count: cleanDataRecords.length }, "Starting DB load");

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  // Use DB transaction (All or Nothing)
  await AppDataSource.transaction(async (manager) => {
    for (const item of cleanDataRecords) {
      try {
        // Check if the record exists
        const existing = await manager.findOne(Record, {
          where: { id: item.id },
        });

        if (existing) {
          skipped++;
          continue;
        }

        const newRecord = manager.create(Record, {
          id: item.id,
          name: item.name,
          currency: item.currency,
          price: item.price,
          website: item.website,
          last_updated: item.last_updated,
          category: item.category,
          commission_rate: item.commission_rate,
          status: item.status,
          contact_email: item.contact_email,
          tags: item.tags,
          country_code: item.country_code,
          created_at: item.created_at,
          provider_metadata_node_id: item.provider_metadata.node_id,
          provider_metadata_checksum: item.provider_metadata.checksum,
        });

        await manager.save(newRecord);
        inserted++;
      } catch (error) {
        logger.warn({ id: item.id, error }, "Failed to insert record");
        // Rollback transaction on any error
        throw error;
      }
    }
  });

  logger.info(
    {
      total: cleanDataRecords.length,
      inserted,
      skipped,
      duplicated: skipped,
    },
    "DB load completed",
  );
};
