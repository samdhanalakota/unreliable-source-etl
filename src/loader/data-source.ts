import "reflect-metadata";
import { DataSource } from "typeorm";
import { logger } from "../utils/logger.js";
import { env } from "../config/env.js";

import { Record } from "./Record.js";
export const AppDataSource = new DataSource({
  type: "postgres",
  url: env.DATABASE_URL,
  entities: [Record],
  // For DEV/TEST environments only
  synchronize: true,
  logging: false,
});

export const initializeDBConnection = async (): Promise<void> => {
  try {
    logger.info("Initialize DB connection");
    await AppDataSource.initialize();
    logger.info("DB connected and validated schema");
  } catch (error) {
    logger.error({ error }, "Failed to initialized DB");
    throw error;
  }
};

export const closeDBConnection = async (): Promise<void> => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    logger.info("DB connection closed");
  }
};
