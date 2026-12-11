import type { Adapter } from "flags";
import {
  statsigAdapter,
  type DynamicConfig,
  type FeatureGate,
  type StatsigUser,
} from "@flags-sdk/statsig";

export function isStatsigConfigured(
  envInput: Record<string, string | undefined> = process.env,
): boolean {
  const key = envInput.STATSIG_SERVER_API_KEY;
  return typeof key === "string" && key.trim().length > 0;
}

export interface SafeStatsigGateOptions<T> {
  map: (gate: FeatureGate) => T;
  fallback: () => T;
  envOverride?: () => T | undefined;
  exposureLogging?: boolean;
}

function resolveOrigin<T>(
  baseAdapter: Adapter<T, StatsigUser>,
  key: string,
) {
  if (!process.env.STATSIG_PROJECT_ID?.trim()) {
    return undefined;
  }
  return typeof baseAdapter.origin === "function"
    ? baseAdapter.origin(key)
    : baseAdapter.origin;
}

/**
 * Wraps `@flags-sdk/statsig` featureGate so ScholarX never crashes when
 * `STATSIG_SERVER_API_KEY` is not yet provisioned (local dev / CI) or if a
 * remote Statsig sync fails at runtime.
 */
export function createSafeStatsigGateAdapter<T>({
  map,
  fallback,
  envOverride,
  exposureLogging = false,
}: SafeStatsigGateOptions<T>): Adapter<T, StatsigUser> {
  const baseAdapter = statsigAdapter.featureGate(map, { exposureLogging });

  return {
    origin: (key) => resolveOrigin(baseAdapter, key),
    decide: async (params) => {
      const override = envOverride?.();
      if (override !== undefined) {
        return override;
      }

      if (!isStatsigConfigured()) {
        return fallback();
      }

      try {
        const value = await baseAdapter.decide(params);
        return value === undefined ? fallback() : value;
      } catch (error) {
        console.warn(
          `[flags] Statsig gate "${params.key}" evaluation failed; using fallback.`,
          error instanceof Error ? error.message : String(error),
        );
        return fallback();
      }
    },
  };
}

export interface SafeStatsigConfigOptions<T> {
  map: (config: DynamicConfig) => T;
  fallback: () => T;
  envOverride?: () => T | undefined;
  exposureLogging?: boolean;
}

export function createSafeStatsigConfigAdapter<T>({
  map,
  fallback,
  envOverride,
  exposureLogging = false,
}: SafeStatsigConfigOptions<T>): Adapter<T, StatsigUser> {
  const baseAdapter = statsigAdapter.dynamicConfig(map, { exposureLogging });

  return {
    origin: (key) => resolveOrigin(baseAdapter, key),
    decide: async (params) => {
      const override = envOverride?.();
      if (override !== undefined) {
        return override;
      }

      if (!isStatsigConfigured()) {
        return fallback();
      }

      try {
        const value = await baseAdapter.decide(params);
        return value === undefined ? fallback() : value;
      } catch (error) {
        console.warn(
          `[flags] Statsig config "${params.key}" evaluation failed; using fallback.`,
          error instanceof Error ? error.message : String(error),
        );
        return fallback();
      }
    },
  };
}
