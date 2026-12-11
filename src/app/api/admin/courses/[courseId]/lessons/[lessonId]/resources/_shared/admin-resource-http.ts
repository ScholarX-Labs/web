import { NextResponse } from "next/server";
import { z } from "zod";
import { isLessonResourceError } from "@/domain/courses/lesson-resources";

export interface AdminJsonSession {
  user: {
    id: string;
    role?: string | null;
  };
}

export type GetJsonSession = () => Promise<AdminJsonSession | null>;

const uuidSchema = z.string().uuid();

export async function requireAdminJsonSession(
  getSessionFn: GetJsonSession,
): Promise<
  | { ok: true; session: AdminJsonSession }
  | { ok: false; response: NextResponse }
> {
  const session = await getSessionFn();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 },
      ),
    };
  }

  if (session.user.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Admin permissions required", code: "FORBIDDEN" },
        { status: 403 },
      ),
    };
  }

  return { ok: true, session };
}

export function validateUuidMap<T extends Record<string, string>>(
  values: T,
): { ok: true; data: T } | { ok: false; response: NextResponse } {
  for (const [key, value] of Object.entries(values)) {
    if (!uuidSchema.safeParse(value).success) {
      return {
        ok: false,
        response: NextResponse.json(
          { error: `Invalid ${key} format`, code: "BAD_REQUEST" },
          { status: 400 },
        ),
      };
    }
  }
  return { ok: true, data: values };
}

export async function parseValidatedJsonBody<TSchema extends z.ZodTypeAny>(
  request: Request,
  schema: TSchema,
): Promise<
  | { ok: true; data: z.infer<TSchema> }
  | { ok: false; response: NextResponse }
> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request body", code: "BAD_REQUEST" },
        { status: 400 },
      ),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid input",
          code: "VALIDATION_ERROR",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      ),
    };
  }

  return { ok: true, data: parsed.data };
}

export function extractAuditMetadata(request: Request, adminId: string) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ipAddress = forwarded?.split(",")[0]?.trim() || undefined;
  const userAgent = request.headers.get("user-agent") || undefined;
  return { adminId, ipAddress, userAgent };
}

export function handleAdminResourceError(
  error: unknown,
  contextTag: string,
): NextResponse {
  if (isLessonResourceError(error)) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.statusCode },
    );
  }

  console.error(`[${contextTag}]`, error);
  return NextResponse.json(
    { error: "Internal Server Error", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}
