export const ARTIFACT_STORAGE_CONTAINER = "certificates";
export const MAX_GENERATION_ATTEMPTS = 5;
export const BACKOFF_BASE_MS = 30_000;
export const BACKOFF_MAX_MS = 600_000;
export const STALE_PENDING_MS = 2 * 60 * 1000;
export const STALE_GENERATING_MS = 3 * 60 * 1000;
export const MIN_VALID_PDF_BYTES = 500;
export const DEFAULT_DOWNLOAD_URL_TTL_SECONDS = 300;

export function computeRetryBackoffMs(attempts: number): number {
  const exponent = Math.max(0, attempts);
  return Math.min(Math.pow(2, exponent) * BACKOFF_BASE_MS, BACKOFF_MAX_MS);
}

export function computeNextAttemptAt(
  attempts: number,
  now: Date = new Date(),
): Date | undefined {
  if (attempts >= MAX_GENERATION_ATTEMPTS) {
    return undefined;
  }
  return new Date(now.getTime() + computeRetryBackoffMs(attempts));
}
