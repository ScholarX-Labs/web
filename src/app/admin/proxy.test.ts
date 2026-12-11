import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const SESSION_COOKIE = "better-auth.session_token=test-session";

describe("admin proxy routing", () => {
  it("passes through authenticated /admin without next-intl rewrite", () => {
    const request = new NextRequest("http://localhost:3000/admin", {
      headers: { cookie: SESSION_COOKIE },
    });

    const response = proxy(request);

    assert.equal(response.headers.get("x-middleware-next"), "1");
    assert.equal(response.headers.get("x-middleware-rewrite"), null);
    assert.equal(response.headers.get("location"), null);
  });

  it("passes through authenticated /admin/courses without next-intl rewrite", () => {
    const request = new NextRequest("http://localhost:3000/admin/courses", {
      headers: { cookie: SESSION_COOKIE },
    });

    const response = proxy(request);

    assert.equal(response.headers.get("x-middleware-next"), "1");
    assert.equal(response.headers.get("x-middleware-rewrite"), null);
    assert.equal(response.headers.get("location"), null);
  });

  it("passes through unauthenticated /admin so admin layout enforces auth", () => {
    const request = new NextRequest("http://localhost:3000/admin");

    const response = proxy(request);

    assert.equal(response.headers.get("x-middleware-next"), "1");
    assert.equal(response.headers.get("x-middleware-rewrite"), null);
    assert.equal(response.headers.get("location"), null);
  });

  it("redirects authenticated /ar/admin to canonical /admin", () => {
    const request = new NextRequest("http://localhost:3000/ar/admin", {
      headers: { cookie: SESSION_COOKIE },
    });

    const response = proxy(request);

    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), "http://localhost:3000/admin");
  });

  it("redirects authenticated /en/admin/courses?page=2 to canonical /admin/courses?page=2", () => {
    const request = new NextRequest(
      "http://localhost:3000/en/admin/courses?page=2",
      {
        headers: { cookie: SESSION_COOKIE },
      },
    );

    const response = proxy(request);

    assert.equal(response.status, 307);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:3000/admin/courses?page=2",
    );
  });

  it("redirects unauthenticated /ar/admin to /ar/auth/signin", () => {
    const request = new NextRequest("http://localhost:3000/ar/admin");

    const response = proxy(request);

    assert.equal(response.status, 307);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:3000/ar/auth/signin",
    );
  });

  it("does not treat /administrator as an excluded /admin prefix", () => {
    const request = new NextRequest("http://localhost:3000/administrator");

    const response = proxy(request);

    assert.equal(response.status, 307);
    assert.equal(
      response.headers.get("location"),
      "http://localhost:3000/auth/signin",
    );
  });
});
