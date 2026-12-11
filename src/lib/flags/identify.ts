import type { ReadonlyHeaders, ReadonlyRequestCookies } from "flags";
import { dedupe } from "flags/next";
import type { StatsigUser } from "@flags-sdk/statsig";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/locales";

export const VISITOR_ID_COOKIE = "sx_visitor_id";
export const VISITOR_ID_HEADER = "x-sx-visitor-id";

const SESSION_COOKIE_NAME = "better-auth.session_token";
const SECURE_SESSION_COOKIE_NAME = `__Secure-${SESSION_COOKIE_NAME}`;

export interface RequestIdentityInputs {
  cookies: ReadonlyRequestCookies;
  headers: ReadonlyHeaders;
}

export function extractVisitorId({
  cookies,
  headers,
}: RequestIdentityInputs): string | null {
  const fromCookie = cookies.get(VISITOR_ID_COOKIE)?.value?.trim();
  if (fromCookie) return fromCookie;

  const fromHeader = headers.get(VISITOR_ID_HEADER)?.trim();
  if (fromHeader) return fromHeader;

  return null;
}

export function buildStatsigUser({
  cookies,
  headers,
}: RequestIdentityInputs): StatsigUser {
  const visitorId = extractVisitorId({ cookies, headers });
  const rawLocale =
    headers.get("x-next-intl-locale") ?? cookies.get("NEXT_LOCALE")?.value;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const hasSession = Boolean(
    cookies.get(SESSION_COOKIE_NAME)?.value ||
      cookies.get(SECURE_SESSION_COOKIE_NAME)?.value,
  );

  return {
    userID: visitorId ?? "anonymous",
    customIDs: visitorId ? { visitorId } : undefined,
    custom: {
      locale,
      authenticated: hasSession,
    },
  };
}

/**
 * Deduplicated per-request Statsig user identity builder.
 * Runs at most once per request across all flags evaluated via `evaluate()`.
 */
export const identifyStatsigUser = dedupe(
  ({ cookies, headers }: RequestIdentityInputs): StatsigUser =>
    buildStatsigUser({ cookies, headers }),
);
