import { NextRequest } from "next/server";
import { getSession } from "@/lib/dal";
import { createLessonResourcesService } from "@/domain/courses/lesson-resources";
import { checkDistributedRateLimit } from "@/lib/rate-limit/rate-limit.factory";
import {
  createOpenLessonResourceHandlers,
  type OpenResourceRouteContext,
} from "./route-handlers";

export const dynamic = "force-dynamic";

const handlers = createOpenLessonResourceHandlers({
  getSession: () => getSession(),
  service: createLessonResourcesService(),
  checkRateLimit: checkDistributedRateLimit,
});

export async function HEAD() {
  return handlers.HEAD();
}

export async function GET(
  request: NextRequest,
  context: OpenResourceRouteContext,
) {
  return handlers.GET(request, context);
}
