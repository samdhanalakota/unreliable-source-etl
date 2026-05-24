import "reflect-metadata";
import dotenv from 'dotenv';
dotenv.config(); 
import { extractAllData } from "./extractor/extractor.js";
import { env } from "./config/env.js";
import { transformData } from "./transformer/transformer.js";
import {
  initializeDBConnection,
  closeDBConnection,
} from "./loader/data-source.js";
import { loadDataRecords } from "./loader/loader.js";
import { logger } from "./utils/logger.js";

async function bootstrap() {
  try {
    logger.info("Starting ETL pipeline");
    
    // Initialize database
    await initializeDBConnection();

    logger.info("Step 1: Extracting data");
    // Extract Data
    const rawDataRecords = await extractAllData();

    // Transform Data
    logger.info("Step 2/3: Transforming data");
    const cleanDataRecords = transformData(rawDataRecords);

    // Load Data
    logger.info(
      { totalCleanRecords: cleanDataRecords.length },
      "Loading data to database",
    );
    await loadDataRecords(cleanDataRecords);

    logger.info("ETL pipeline completed successfully");
  } catch (error) {
    logger.error({ error }, "ETL pipeline failed!");
    process.exit(1);
  } finally {
    await closeDBConnection();
  }
}

bootstrap();
