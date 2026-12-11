import { NextResponse } from "next/server";
import { getSession } from "@/lib/dal";
import {
  createLessonResourceSchema,
  createLessonResourcesService,
} from "@/domain/courses/lesson-resources";
import {
  extractAuditMetadata,
  handleAdminResourceError,
  parseValidatedJsonBody,
  requireAdminJsonSession,
  validateUuidMap,
} from "./_shared/admin-resource-http";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ courseId: string; lessonId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const { courseId, lessonId } = paramsResult.data;
    const result = await createLessonResourcesService().listForAdmin(
      courseId,
      lessonId,
    );

    return NextResponse.json(result);
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources GET");
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const authResult = await requireAdminJsonSession(getSession);
    if (!authResult.ok) return authResult.response;

    const paramsResult = validateUuidMap(await context.params);
    if (!paramsResult.ok) return paramsResult.response;

    const bodyResult = await parseValidatedJsonBody(
      request,
      createLessonResourceSchema,
    );
    if (!bodyResult.ok) return bodyResult.response;

    const { courseId, lessonId } = paramsResult.data;
    const created = await createLessonResourcesService().createForAdmin(
      courseId,
      lessonId,
      bodyResult.data,
      extractAuditMetadata(request, authResult.session.user.id),
    );

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleAdminResourceError(error, "AdminResources POST");
  }
}
