import assert from "node:assert/strict";
import test from "node:test";
import {
  EnrollmentRequiredError,
  LessonNotFoundError,
  ResourceNotFoundError,
} from "@/domain/courses/lesson-resources/application/lesson-resource.errors";
import {
  createOpenLessonResourceHandlers,
  type LearnerOpenRouteDeps,
} from "./route-handlers";

const PARAMS = {
  courseId: "11111111-1111-4111-8111-111111111111",
  lessonId: "22222222-2222-4222-8222-222222222222",
  resourceId: "33333333-3333-4333-8333-333333333333",
};

const BASE_URL = `http://localhost:3000/api/courses/${PARAMS.courseId}/lessons/${PARAMS.lessonId}/resources/${PARAMS.resourceId}/open`;

function makeHandlers(overrides: Partial<LearnerOpenRouteDeps> = {}) {
  return createOpenLessonResourceHandlers({
    getSession: async () => ({ user: { id: "user-1" } }),
    checkRateLimit: async () => ({
      allowed: true,
      remaining: 59,
      resetAt: Date.now() + 60_000,
      source: "redis",
    }),
    service: {
      openLearnerResource: async () => ({
        redirectUrl: "https://drive.google.com/file/d/abc/view",
        resourceId: PARAMS.resourceId,
        resourceType: "slides",
        destinationHost: "drive.google.com",
      }),
    },
    ...overrides,
  });
}

test("HEAD returns 204 with no side effects", async () => {
  let called = false;
  const handlers = makeHandlers({
    service: {
      openLearnerResource: async () => {
        called = true;
        throw new Error("Should not be called");
      },
    },
  });

  const response = await handlers.HEAD();
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(called, false);
});

test("GET ignores prefetch and preview headers with 204", async () => {
  for (const [headerName, headerValue] of [
    ["Sec-Purpose", "prefetch"],
    ["Purpose", "prefetch"],
    ["X-Purpose", "preview"],
  ] as const) {
    let called = false;
    const handlers = makeHandlers({
      service: {
        openLearnerResource: async () => {
          called = true;
          throw new Error("Should not be called");
        },
      },
    });

    const response = await handlers.GET(
      new Request(BASE_URL, { headers: { [headerName]: headerValue } }),
      { params: Promise.resolve(PARAMS) },
    );

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(called, false);
  }
});

test("GET returns 401 when unauthenticated", async () => {
  const handlers = makeHandlers({ getSession: async () => null });
  const response = await handlers.GET(new Request(BASE_URL), {
    params: Promise.resolve(PARAMS),
  });

  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
});

test("GET returns 400 when UUID params are invalid", async () => {
  const handlers = makeHandlers();
  const response = await handlers.GET(new Request(BASE_URL), {
    params: Promise.resolve({ ...PARAMS, resourceId: "not-a-uuid" }),
  });

  assert.equal(response.status, 400);
});

test("GET returns 429 with Retry-After when rate-limited", async () => {
  const handlers = makeHandlers({
    checkRateLimit: async () => ({
      allowed: false,
      remaining: 0,
      resetAt: Date.now() + 30_000,
      retryAfterSeconds: 30,
      source: "redis",
      reason: "limit_exceeded",
    }),
  });

  const response = await handlers.GET(new Request(BASE_URL), {
    params: Promise.resolve(PARAMS),
  });

  assert.equal(response.status, 429);
  assert.equal(response.headers.get("retry-after"), "30");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
});

test("GET returns 403 when learner is not actively enrolled", async () => {
  const handlers = makeHandlers({
    service: {
      openLearnerResource: async () => {
        throw new EnrollmentRequiredError();
      },
    },
  });

  const response = await handlers.GET(new Request(BASE_URL), {
    params: Promise.resolve(PARAMS),
  });

  assert.equal(response.status, 403);
  assert.equal(response.headers.get("cache-control"), "private, no-store");
});

test("GET returns 404 when lesson mismatch or resource archived/missing", async () => {
  for (const err of [
    new LessonNotFoundError(PARAMS.lessonId),
    new ResourceNotFoundError(PARAMS.resourceId),
  ]) {
    const handlers = makeHandlers({
      service: {
        openLearnerResource: async () => {
          throw err;
        },
      },
    });

    const response = await handlers.GET(new Request(BASE_URL), {
      params: Promise.resolve(PARAMS),
    });

    assert.equal(response.status, 404);
  }
});

test("GET returns 302 Found with private caching and no-referrer policy", async () => {
  const handlers = makeHandlers();
  const response = await handlers.GET(new Request(BASE_URL), {
    params: Promise.resolve(PARAMS),
  });

  assert.equal(response.status, 302);
  assert.equal(
    response.headers.get("location"),
    "https://drive.google.com/file/d/abc/view",
  );
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
});
