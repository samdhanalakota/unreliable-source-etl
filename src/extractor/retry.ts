const INITIAL_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 30_000;

export const delay = (ms): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export function calculateBackoff(attempt: number): number {
  const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt);
  return Math.min(backoff, MAX_BACKOFF_MS);
}

export const parseRetryAfter = (retryAfter: string | string[]) => {
  if (!retryAfter) return null;

  const value = Array.isArray(retryAfter) ? retryAfter[0] : retryAfter;

  // Parsing as seconds first
  const seconds = Number(value);
  if (!isNaN(seconds) && seconds >= 0) {
    return seconds * 1000;
  }

  // Parsing as HTTP date
  const date = Date.parse(value as string);
  if (!isNaN(date)) {
    return Math.max(0, date - Date.now());
  }

  return null;
};

export const MAX_RETRIES = 5;
