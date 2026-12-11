import { NextResponse } from "next/server";
import { getSession } from "@/lib/dal";
import { createLessonResourcesService } from "@/domain/courses/lesson-resources";
import {
  extractAuditMetadata,
  handleAdminResourceError,
  requireAdminJsonSession,
  validateUuidMap,
} from "../../_shared/admin-resource-http";

export const dynamic = "force-dynamic";

type RestoreRouteContext = {
  params: Promise<{ courseId: string; lessonId: string; resourceId: string }>;
};

export async function POST(request: Request, context: RestoreRouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const { courseId, lessonId, resourceId } = paramsResult.data;
    const restored = await createLessonResourcesService().restoreForAdmin(
      courseId,
      lessonId,
      resourceId,
      extractAuditMetadata(request, authResult.session.user.id),
    );

    return NextResponse.json(restored);
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources Restore POST");
  }
}
