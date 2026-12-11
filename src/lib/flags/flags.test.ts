import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildStatsigUser,
  extractVisitorId,
  VISITOR_ID_COOKIE,
  VISITOR_ID_HEADER,
} from "./identify";
import {
  createSafeStatsigGateAdapter,
  isStatsigConfigured,
} from "./statsig-adapter";

function makeCookies(map: Record<string, string>) {
  return {
    get: (name: string) =>
      name in map ? { name, value: map[name]! } : undefined,
    getAll: () =>
      Object.entries(map).map(([name, value]) => ({ name, value })),
    has: (name: string) => name in map,
  } as unknown as Parameters<typeof extractVisitorId>[0]["cookies"];
}

function makeHeaders(map: Record<string, string>) {
  const lower = Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k.toLowerCase(), v]),
  );
  return {
    get: (name: string) => lower[name.toLowerCase()] ?? null,
    has: (name: string) => name.toLowerCase() in lower,
  } as unknown as Parameters<typeof extractVisitorId>[0]["headers"];
}

describe("Statsig feature flag helpers", () => {
  it("detects whether STATSIG_SERVER_API_KEY is configured", () => {
    assert.equal(isStatsigConfigured({}), false);
    assert.equal(isStatsigConfigured({ STATSIG_SERVER_API_KEY: "   " }), false);
    assert.equal(
      isStatsigConfigured({ STATSIG_SERVER_API_KEY: "secret-123" }),
      true,
    );
  });

  it("prefers visitor cookie, falls back to proxy header, and attaches locale/auth context", () => {
    const fromCookie = buildStatsigUser({
      cookies: makeCookies({
        [VISITOR_ID_COOKIE]: "vis-cookie-1",
        "better-auth.session_token": "tok",
      }),
      headers: makeHeaders({
        [VISITOR_ID_HEADER]: "vis-header-2",
        "x-next-intl-locale": "ar",
      }),
    });
    assert.equal(fromCookie.userID, "vis-cookie-1");
    assert.deepEqual(fromCookie.customIDs, { visitorId: "vis-cookie-1" });
    assert.deepEqual(fromCookie.custom, { locale: "ar", authenticated: true });

    const fromHeader = buildStatsigUser({
      cookies: makeCookies({}),
      headers: makeHeaders({ [VISITOR_ID_HEADER]: "vis-header-2" }),
    });
    assert.equal(fromHeader.userID, "vis-header-2");
    assert.deepEqual(fromHeader.custom, { locale: "en", authenticated: false });
  });

  it("falls back safely when STATSIG_SERVER_API_KEY is unset and respects envOverride", async () => {
    const prevKey = process.env.STATSIG_SERVER_API_KEY;
    delete process.env.STATSIG_SERVER_API_KEY;

    try {
      const adapter = createSafeStatsigGateAdapter({
        map: (gate) => (gate.value ? "v3" : "v2"),
        fallback: () => "v2" as const,
      });

      const result = await adapter.decide({
        key: "homepage_v3_enabled",
        entities: { userID: "vis-1" },
        headers: makeHeaders({}),
        cookies: makeCookies({}),
      });
      assert.equal(result, "v2");

      const overriddenAdapter = createSafeStatsigGateAdapter({
        envOverride: () => "v3" as const,
        map: (gate) => (gate.value ? "v3" : "v2"),
        fallback: () => "v2" as const,
      });
      const overridden = await overriddenAdapter.decide({
        key: "homepage_v3_enabled",
        entities: { userID: "vis-1" },
        headers: makeHeaders({}),
        cookies: makeCookies({}),
      });
      assert.equal(overridden, "v3");
    } finally {
      if (prevKey !== undefined) {
        process.env.STATSIG_SERVER_API_KEY = prevKey;
      }
    }
  });
});
