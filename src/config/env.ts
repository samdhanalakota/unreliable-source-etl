import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

/**
 * Environment variable validation
 */
const envSchema = z.object({
  PORT: z.coerce.number().default(3000),

  DATABASE_URL: z.string(),
  CHAOS_SERVER_URL: z.string(),
});

export const env = envSchema.parse(process.env);
