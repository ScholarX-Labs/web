import axios from "axios";
import { apiClient } from "@/lib/api/client";
import type { SearchResult } from "@/lib/ai-search/types";

export type AiSearchErrorCode = "VALIDATION" | "RATE_LIMIT" | "SERVER" | "NETWORK";

/**
 * Typed error thrown by `aiSearchService` so the UI can distinguish
 * validation errors, rate-limit cooldowns, and transient upstream failures.
 */
export class AiSearchApiError extends Error {
  readonly status: number;
  readonly code: AiSearchErrorCode;
  readonly retryAfterSeconds?: number;

  constructor(params: {
    message: string;
    status: number;
    code: AiSearchErrorCode;
    retryAfterSeconds?: number;
  }) {
    super(params.message);
    this.name = "AiSearchApiError";
    this.status = params.status;
    this.code = params.code;
    this.retryAfterSeconds = params.retryAfterSeconds;
  }
}

function parseRetryAfterSeconds(headerValue: unknown): number | undefined {
  if (typeof headerValue !== "string" && typeof headerValue !== "number") {
    return undefined;
  }
  const parsed = Number.parseInt(String(headerValue), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

export const aiSearchService = {
  async search(query: string, signal?: AbortSignal): Promise<SearchResult[]> {
    try {
      const response = await apiClient.get<SearchResult[]>("/opportunities/search", {
        params: { q: query },
        signal,
      });

      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      if (axios.isCancel(error)) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const status = error.response?.status ?? 0;
        const serverMessage =
          typeof error.response?.data?.error === "string"
            ? error.response.data.error
            : error.message;

        if (status === 400) {
          throw new AiSearchApiError({
            message: serverMessage,
            status,
            code: "VALIDATION",
          });
        }

        if (status === 429) {
          const retryAfterSeconds = parseRetryAfterSeconds(
            error.response?.headers?.["retry-after"],
          );
          throw new AiSearchApiError({
            message: serverMessage,
            status,
            code: "RATE_LIMIT",
            retryAfterSeconds,
          });
        }

        if (status >= 500) {
          throw new AiSearchApiError({
            message: serverMessage,
            status,
            code: "SERVER",
          });
        }

        throw new AiSearchApiError({
          message: serverMessage || "Network error",
          status,
          code: "NETWORK",
        });
      }

      throw new AiSearchApiError({
        message: error instanceof Error ? error.message : "Unknown error",
        status: 0,
        code: "NETWORK",
      });
    }
  },
};
