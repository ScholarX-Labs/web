import { z } from "zod";

function normalizeOptionalString(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

const optionalString = z.preprocess(
  normalizeOptionalString,
  z.string().min(1).optional(),
);
const optionalUrl = z.preprocess(
  normalizeOptionalString,
  z.string().url().optional(),
);
const optionalHttpsUrl = z.preprocess(
  normalizeOptionalString,
  z
    .string()
    .url()
    .regex(/^https:\/\//i, "must use the https:// scheme")
    .optional(),
);
const optionalDigits = z.preprocess(
  normalizeOptionalString,
  z.string().regex(/^\d+$/).optional(),
);
const optionalBooleanString = z.preprocess(
  normalizeOptionalString,
  z.enum(["true", "false"]).optional(),
);
const optionalHomepageVersion = z.preprocess(
  normalizeOptionalString,
  z.enum(["v2", "v3"]).optional(),
);

const envSchema = z.object({
  HOMEPAGE_VERSION: optionalHomepageVersion,
  NEXT_PUBLIC_HOMEPAGE_VERSION: optionalHomepageVersion,
  NEXT_PUBLIC_API_URL: z.string().min(1).default("/api"),
  NEXT_PUBLIC_API_BASE_URL: z.string().min(1).default("/api"),
  NEXT_PUBLIC_POSTHOG_KEY: optionalString,
  NEXT_PUBLIC_POSTHOG_HOST: optionalUrl,

  AZURE_STORAGE_CONNECTION_STRING: optionalString,

  // Image storage — controls avatar & course-image uploads
  // "vercel" (default) uses Vercel Blob; "azure" falls back to Azure Blob Storage
  UPLOAD_STORAGE_ADAPTER: z.enum(["vercel", "azure"]).optional(),
  // Certificate storage & renderer — Vercel Blob + pdf-lib are default in prod
  CERTIFICATE_STORAGE_ADAPTER: z.enum(["vercel", "azure", "memory"]).optional(),
  CERTIFICATE_RENDERER_ADAPTER: z
    .enum(["pdf-lib", "fake", "playwright"])
    .optional(),
  CERTIFICATE_LEGACY_OUTBOX_ENABLED: optionalBooleanString,
  // Vercel Blob token — auto-injected by Vercel when a store is linked to the project
  BLOB_READ_WRITE_TOKEN: optionalString,

  AZURE_REDIS_HOST: optionalString,
  AZURE_REDIS_PORT: optionalDigits,
  AZURE_REDIS_KEY: optionalString,
  AZURE_REDIS_CLUSTER: optionalBooleanString,
  AZURE_REDIS_TLS: optionalBooleanString,
  REDIS_URL: optionalUrl,
  REDIS_HOST: optionalString,
  REDIS_PORT: optionalDigits,
  REDIS_PASSWORD: optionalString,
  REDIS_CONNECT_TIMEOUT_MS: optionalDigits,
  REDIS_COMMAND_TIMEOUT_MS: optionalDigits,
  REDIS_MAX_RETRIES_PER_REQUEST: optionalDigits,
  REDIS_KEY_PREFIX: optionalString,
  CACHE_ENABLED: optionalBooleanString,
  DISTRIBUTED_RATE_LIMITS_ENABLED: optionalBooleanString,

  // Upstash REST / Vercel KV REST
  UPSTASH_REDIS_KV_REST_API_URL: optionalHttpsUrl,
  UPSTASH_REDIS_KV_REST_API_TOKEN: optionalString,

  AVATAR_UPLOAD_ENABLED: optionalBooleanString,

  SCHOLARX_EXECUTIVE_DASHBOARD_ENABLED: optionalBooleanString,
  SCHOLARX_EXECUTIVE_TEAM_OPS_ENABLED: optionalBooleanString,
  SCHOLARX_EXECUTIVE_FINANCE_ENABLED: optionalBooleanString,
  SCHOLARX_EXECUTIVE_GOVERNANCE_ENABLED: optionalBooleanString,
  SCHOLARX_EXECUTIVE_AI_HEATMAP_ENABLED: optionalBooleanString,
  SCHOLARX_ANALYTICS_ENABLED: optionalBooleanString,
  SCHOLARX_ANALYTICS_INTERNAL_MIRROR_ENABLED: optionalBooleanString,

  BETTER_AUTH_URL: optionalUrl,
  BETTER_AUTH_SECRET: z.preprocess(
    normalizeOptionalString,
    z.string().min(32).optional(),
  ),

  // Statsig & Vercel Flags SDK (optional — falls back safely when unset)
  STATSIG_SERVER_API_KEY: optionalString,
  STATSIG_CONSOLE_API_KEY: optionalString,
  STATSIG_PROJECT_ID: optionalString,
  NEXT_PUBLIC_STATSIG_CLIENT_KEY: optionalString,
  FLAGS_SECRET: z.preprocess(
    normalizeOptionalString,
    z.string().min(32).optional(),
  ),
  EXPERIMENTATION_CONFIG: optionalString,
  EXPERIMENTATION_CONFIG_ITEM_KEY: optionalString,

  // Bunny.net — SERVER ONLY
  BUNNY_CDN_TOKEN_AUTH_KEY: optionalString,
  BUNNY_VIDEO_LIBRARY_API_KEY: optionalString,
  BUNNY_CDN_HOSTNAME: optionalString,
  BUNNY_VIDEO_LIBRARY_ID: optionalString,
});

type EnvInput = Record<string, string | undefined>;

function readEnv(input: EnvInput, key: string): string | undefined {
  return normalizeOptionalString(input[key]) as string | undefined;
}

function formatPath(path: PropertyKey[]): string {
  return path.length > 0 ? path.join(".") : "ENV";
}

function validateRedisEnv(input: EnvInput): string[] {
  const issues: string[] = [];
  const cacheEnabled = readEnv(input, "CACHE_ENABLED") === "true";
  const distributedRateLimitsEnabled =
    readEnv(input, "DISTRIBUTED_RATE_LIMITS_ENABLED") === "true";
  const redisRequired = cacheEnabled || distributedRateLimitsEnabled;

  const upstashUrl = readEnv(input, "UPSTASH_REDIS_KV_REST_API_URL");
  const upstashToken = readEnv(input, "UPSTASH_REDIS_KV_REST_API_TOKEN");
  const redisUrl = readEnv(input, "REDIS_URL");
  const azureHost = readEnv(input, "AZURE_REDIS_HOST");
  const redisHost = readEnv(input, "REDIS_HOST");
  const redisPrefix = readEnv(input, "REDIS_KEY_PREFIX");

  // An Upstash REST connection is valid when both URL and token are provided.
  const upstashConfigured = Boolean(upstashUrl && upstashToken);

  if (!redisRequired) return issues;

  if (!upstashConfigured && !redisUrl && !azureHost && !redisHost) {
    issues.push(
      "Set one Redis connection mode when CACHE_ENABLED=true or DISTRIBUTED_RATE_LIMITS_ENABLED=true: " +
      "UPSTASH_REDIS_KV_REST_API_URL + UPSTASH_REDIS_KV_REST_API_TOKEN (recommended for Vercel), " +
      "REDIS_URL, AZURE_REDIS_HOST, or REDIS_HOST.",
    );
  }

  if (upstashUrl && !upstashToken) {
    issues.push("Set UPSTASH_REDIS_KV_REST_API_TOKEN when UPSTASH_REDIS_KV_REST_API_URL is set.");
  }

  if (upstashToken && !upstashUrl) {
    issues.push("Set UPSTASH_REDIS_KV_REST_API_URL when UPSTASH_REDIS_KV_REST_API_TOKEN is set.");
  }

  if (!redisPrefix) {
    issues.push(
      "Set REDIS_KEY_PREFIX when Redis-backed cache or rate limits are enabled.",
    );
  }

  if (
    process.env.NODE_ENV === "development" &&
    redisPrefix &&
    !/(^|:)(dev|local)($|:)/i.test(redisPrefix)
  ) {
    issues.push(
      "In development, REDIS_KEY_PREFIX must include ':dev' or ':local' to avoid mixing with shared/prod keys.",
    );
  }

  if (redisUrl && !/^rediss?:\/\//i.test(redisUrl)) {
    issues.push("REDIS_URL must use redis:// or rediss://.");
  }

  if (azureHost) {
    if (/^https?:\/\//i.test(azureHost) || /[:/]/.test(azureHost)) {
      issues.push(
        "AZURE_REDIS_HOST must be a hostname only, without protocol, slash, or port. Put the port in AZURE_REDIS_PORT.",
      );
    }

    if (!readEnv(input, "AZURE_REDIS_PORT")) {
      issues.push("Set AZURE_REDIS_PORT when AZURE_REDIS_HOST is set.");
    }

    if (process.env.NODE_ENV === "production") {
      if (!readEnv(input, "AZURE_REDIS_KEY")) {
        issues.push("Set AZURE_REDIS_KEY when AZURE_REDIS_HOST is set.");
      }

      if (readEnv(input, "AZURE_REDIS_TLS") !== "true") {
        issues.push("Set AZURE_REDIS_TLS=true for Azure Cache for Redis.");
      }

      if (readEnv(input, "AZURE_REDIS_PORT") !== "6380") {
        issues.push(
          "Use AZURE_REDIS_PORT=6380 for TLS connections to Azure Cache for Redis.",
        );
      }
    }
  }

  if (redisHost && !readEnv(input, "REDIS_PORT")) {
    issues.push("Set REDIS_PORT when REDIS_HOST is set.");
  }

  return issues;
}

export function validateEnv(input: EnvInput = process.env) {
  const parsed = envSchema.safeParse(input);
  const issues = parsed.success
    ? []
    : parsed.error.issues.map(
        (issue) => `${formatPath(issue.path)}: ${issue.message}`,
      );

  issues.push(...validateRedisEnv(input));

  if (issues.length > 0) {
    throw new Error(
      "[ENV] Invalid environment configuration:\n" +
        issues.map((issue) => `- ${issue}`).join("\n") +
        "\nCheck your Vercel env vars or Doppler prod config.",
    );
  }

  if (!parsed.success) {
    throw new Error("[ENV] Invalid environment configuration.");
  }

  return parsed.data;
}

export const env = validateEnv();

// Safety guard: catch accidental exposure of Bunny signing key in client bundles
if (typeof window === "undefined") {
  const publicBunnyKeys = Object.keys(process.env).filter(
    (key) => key.startsWith("NEXT_PUBLIC_BUNNY") || key.startsWith("NEXT_PUBLIC_bunny"),
  );
  if (publicBunnyKeys.length > 0) {
    throw new Error(
      `[ENV] CRITICAL: Bunny secrets must NOT be exposed to the client bundle. ` +
        `Found NEXT_PUBLIC_BUNNY* variables: ${publicBunnyKeys.join(", ")}. ` +
        `Remove them or rename without the NEXT_PUBLIC_ prefix.`,
    );
  }
}

if (typeof window !== "undefined") {
  console.log("[ENV] NEXT_PUBLIC_API_BASE_URL:", env.NEXT_PUBLIC_API_BASE_URL);
}

export type Env = z.infer<typeof envSchema>;
