import { NextResponse } from "next/server";
import { getSession } from "@/lib/dal";
import {
  createLessonResourcesService,
  updateLessonResourceSchema,
} from "@/domain/courses/lesson-resources";
import {
  extractAuditMetadata,
  handleAdminResourceError,
  parseValidatedJsonBody,
  requireAdminJsonSession,
  validateUuidMap,
} from "../_shared/admin-resource-http";

export const dynamic = "force-dynamic";

type ResourceRouteContext = {
  params: Promise<{ courseId: string; lessonId: string; resourceId: string }>;
};

export async function PATCH(request: Request, context: ResourceRouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const bodyResult = await parseValidatedJsonBody(
      request,
      updateLessonResourceSchema,
    );
    if (!bodyResult.ok) return bodyResult.response;

    const { courseId, lessonId, resourceId } = paramsResult.data;
    const updated = await createLessonResourcesService().updateForAdmin(
      courseId,
      lessonId,
      resourceId,
      bodyResult.data,
      extractAuditMetadata(request, authResult.session.user.id),
    );

    return NextResponse.json(updated);
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources PATCH");
  }
}

export async function DELETE(request: Request, context: ResourceRouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const { courseId, lessonId, resourceId } = paramsResult.data;
    const archived = await createLessonResourcesService().archiveForAdmin(
      courseId,
      lessonId,
      resourceId,
      extractAuditMetadata(request, authResult.session.user.id),
    );

    return NextResponse.json(archived);
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources DELETE");
  }
}
