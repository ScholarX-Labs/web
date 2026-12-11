import { NextResponse } from "next/server";
import { getSession } from "@/lib/dal";
import {
  createLessonResourcesService,
  reorderLessonResourcesSchema,
} from "@/domain/courses/lesson-resources";
import {
  extractAuditMetadata,
  handleAdminResourceError,
  parseValidatedJsonBody,
  requireAdminJsonSession,
  validateUuidMap,
} from "../_shared/admin-resource-http";

export const dynamic = "force-dynamic";

type ReorderRouteContext = {
  params: Promise<{ courseId: string; lessonId: string }>;
};

export async function PATCH(request: Request, context: ReorderRouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const bodyResult = await parseValidatedJsonBody(
      request,
      reorderLessonResourcesSchema,
    );
    if (!bodyResult.ok) return bodyResult.response;

    const { courseId, lessonId } = paramsResult.data;
    await createLessonResourcesService().reorderForAdmin(
      courseId,
      lessonId,
      bodyResult.data.orderedIds,
      extractAuditMetadata(request, authResult.session.user.id),
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources Reorder PATCH");
  }
}
