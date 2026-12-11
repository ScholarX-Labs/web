import { NextResponse } from "next/server";
import { z } from "zod";
import {
  isLessonResourceError,
  type LessonResourcesService,
} from "@/domain/courses/lesson-resources";
import type {
  DistributedRateLimitRule,
  RateLimitDecision,
} from "@/lib/rate-limit/distributed-rate-limiter.port";

export const OPEN_RESOURCE_RATE_LIMIT_RULE: DistributedRateLimitRule = {
  id: "lesson-resource-open",
  windowSeconds: 60,
  maxRequests: 60,
  failureMode: "fail-open",
};

const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

const paramsSchema = z.object({
  courseId: z.string().uuid(),
  lessonId: z.string().uuid(),
  resourceId: z.string().uuid(),
});

export interface LearnerOpenRouteDeps {
  getSession: (request: Request) => Promise<{ user: { id: string } } | null>;
  service: Pick<LessonResourcesService, "openLearnerResource">;
  checkRateLimit: (
    rule: DistributedRateLimitRule,
    subject: string,
  ) => Promise<RateLimitDecision>;
}

export type OpenResourceRouteContext = {
  params: Promise<{ courseId: string; lessonId: string; resourceId: string }>;
};

export function isPrefetchRequest(request: Request): boolean {
  const secPurpose = request.headers.get("sec-purpose")?.toLowerCase() ?? "";
  const purpose = request.headers.get("purpose")?.toLowerCase() ?? "";
  const xPurpose = request.headers.get("x-purpose")?.toLowerCase() ?? "";
  const xMoz = request.headers.get("x-moz")?.toLowerCase() ?? "";

  return (
    secPurpose.includes("prefetch") ||
    purpose.includes("prefetch") ||
    xPurpose === "preview" ||
    xPurpose.includes("prefetch") ||
    xMoz === "prefetch"
  );
}

function privateJsonError(
  status: number,
  code: string,
  error: string,
  extraHeaders?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    { error, code },
    {
      status,
      headers: {
        ...PRIVATE_NO_STORE_HEADERS,
        ...extraHeaders,
      },
    },
  );
}

export function createOpenLessonResourceHandlers(deps: LearnerOpenRouteDeps) {
  return {
    async HEAD(): Promise<NextResponse> {
      return new NextResponse(null, {
        status: 204,
        headers: PRIVATE_NO_STORE_HEADERS,
      });
    },

    async GET(
      request: Request,
      context: OpenResourceRouteContext,
    ): Promise<NextResponse> {
      if (isPrefetchRequest(request)) {
        return new NextResponse(null, {
          status: 204,
          headers: PRIVATE_NO_STORE_HEADERS,
        });
      }

      const session = await deps.getSession(request);
      const userId = session?.user?.id;
      if (!userId) {
        return privateJsonError(401, "UNAUTHORIZED", "Authentication required");
      }

      const rawParams = await context.params;
      const parsedParams = paramsSchema.safeParse(rawParams);
      if (!parsedParams.success) {
        return privateJsonError(400, "BAD_REQUEST", "Invalid resource parameters");
      }

      const { courseId, lessonId, resourceId } = parsedParams.data;

      const decision = await deps.checkRateLimit(
        OPEN_RESOURCE_RATE_LIMIT_RULE,
        `${userId}:${resourceId}`,
      );
      if (!decision.allowed) {
        const retryAfter =
          "retryAfterSeconds" in decision ? decision.retryAfterSeconds : 60;
        return privateJsonError(
          429,
          "RATE_LIMITED",
          "Too many resource requests. Please wait a moment.",
          { "Retry-After": String(retryAfter) },
        );
      }

      try {
        const result = await deps.service.openLearnerResource({
          userId,
          courseId,
          lessonId,
          resourceId,
        });

        return new NextResponse(null, {
          status: 302,
          headers: {
            Location: result.redirectUrl,
            ...PRIVATE_NO_STORE_HEADERS,
            "Referrer-Policy": "no-referrer",
          },
        });
      } catch (error) {
        if (isLessonResourceError(error)) {
          return privateJsonError(error.statusCode, error.code, error.message);
        }

        console.error("[LessonResourceOpen GET]", error);
        return privateJsonError(500, "INTERNAL_ERROR", "Unable to open resource");
      }
    },
  };
}
