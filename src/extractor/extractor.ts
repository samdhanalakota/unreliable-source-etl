import axios, { AxiosError } from "axios";
import type { ChaosResponse, RawDataRow, FetchResult } from "../types/types.js";
import { logger } from "../utils/logger.js";
import {
  delay,
  calculateBackoff,
  parseRetryAfter,
  MAX_RETRIES,
} from "./retry.js";
import { parseCsv } from "./parsers.js";

const CHAOS_SERVER_URL =
  process.env.CHAOS_SERVER_URL || "http://localhost:4000";

export const fetchPageWithRetry = async (
  page: number,
): Promise<FetchResult> => {
  const url = `${CHAOS_SERVER_URL}/data`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      // Approach (unpredictable response handling)
      // Check the content-type whether CSV or JSON
      // Extract metadata (if JSON) as the data will be fetched per page
      const response = await axios.get(url, {
        params: { page },
        timeout: 10_000,
        responseType: "text",
      });

      const contentType = response.headers["content-type"];

      // Handling both CSV and JSON by checking the content-type
      if (
        typeof contentType === "string" &&
        contentType?.includes("text/csv")
      ) {
        const records = await parseCsv(response.data);
        logger.info(
          { page, count: records.length, format: "csv" },
          "Fetched page",
        );

        return {
          records,
          // CSV doesn't have metadata
          hasMore: null,
        };
      }

      // JSON response
      let data;
      try {
        data = JSON.parse(response.data);
      } catch (parseError) {
        logger.error(
          { page, error: parseError },
          "Failed to parse JSON response",
        );
        if (attempt === MAX_RETRIES) {
          throw new Error(
            `Failed to fetch page ${page}, ${MAX_RETRIES} retries reached`,
          );
        }

        const waitMs = calculateBackoff(attempt);
        const jitter = Math.floor(Math.random() * 250);
        await delay(waitMs + jitter);
        continue;
      }

      if (!data?.data || !Array.isArray(data.data)) {
        logger.error({ page, data }, "Invalid response structure");
        throw new Error(`Invalid response structure for page ${page}`);
      }

      logger.info(
        {
          page,
          count: data.data.length,
          format: "json",
          hasMore: data.metadata?.has_more,
        },
        "Fetched page",
      );

      return {
        records: data.data,
        hasMore: data.metadata?.has_more ?? null,
      };
    } catch (error) {
      // Things to validate
      // Is Rate Limited error?
      // Is Server error?
      // Is network error?
      // Unknown error

      const err = error as AxiosError;
      const status = err.response?.status;

      const isRateLimit = status === 429;
      const isServerError = status && status >= 500 && status < 600;
      const isNetworkError = !err.response;

      if (!isRateLimit && !isServerError && !isNetworkError) {
        logger.error({ page, status }, "Non-retryable error");
        throw error;
      }

      if (attempt === MAX_RETRIES) {
        logger.error({ page, attempts: attempt + 1 }, "max retries exceeded");
        throw new Error(
          `Failed to fetch page ${page}, ${MAX_RETRIES} retries exceed`,
        );
      }

      let waitMs = calculateBackoff(attempt);

      if (isRateLimit) {
        const retryAfterDelay = parseRetryAfter(
          err.response?.headers?.["retry-after"],
        );
        if (retryAfterDelay) {
          waitMs = Math.min(retryAfterDelay, 30_000);
        }
        logger.warn(
          { page, status, waitMs, attempt: attempt + 1 },
          "Rate limited",
        );
      } else if (isServerError) {
        logger.warn(
          { page, status, waitMs, attempt: attempt + 1 },
          "Server error, retying",
        );
      } else {
        logger.warn(
          { page, status, waitMs, attempt: attempt + 1 },
          "Network error, retrying",
        );
      }

      const jitter = Math.floor(Math.random() * 250);
      await delay(waitMs + jitter);
    }
  }

  throw new Error(`EXTRACTOR: Unexpected retry loop exit for page ${page}`);
};

export const extractAllData = async (): Promise<RawDataRow[]> => {
  const records: RawDataRow[] = [];
  let page = 1;
  const maxPages = 50;

  logger.info("Starting data extraction");

  while (page <= maxPages) {
    const result = await fetchPageWithRetry(page);
    records.push(...result.records);

    logger.info(
      {
        page,
        total: records.length,
      },
      "Extracted page data",
    );

    if (result.hasMore === false) {
      logger.info({ page, total: records.length }, "Extraction complete");
      break;
    }

    page++;
  }

  logger.info({ pages: page, total: records.length }, "Extraction complete");
  return records;
};
