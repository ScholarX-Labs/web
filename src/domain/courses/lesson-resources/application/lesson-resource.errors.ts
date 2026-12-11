export type LessonResourceErrorCode =
  | "LESSON_NOT_FOUND"
  | "RESOURCE_NOT_FOUND"
  | "ENROLLMENT_REQUIRED"
  | "INVALID_REORDER_SET"
  | "VALIDATION_ERROR";

const ERROR_STATUS_MAP: Record<LessonResourceErrorCode, number> = {
  LESSON_NOT_FOUND: 404,
  RESOURCE_NOT_FOUND: 404,
  ENROLLMENT_REQUIRED: 403,
  INVALID_REORDER_SET: 409,
  VALIDATION_ERROR: 400,
};

export class LessonResourceError extends Error {
  readonly statusCode: number;

  constructor(
    message: string,
    readonly code: LessonResourceErrorCode,
  ) {
    super(message);
    this.name = "LessonResourceError";
    this.statusCode = ERROR_STATUS_MAP[code];
  }
}

export class LessonNotFoundError extends LessonResourceError {
  constructor(lessonId: string) {
    super(`Lesson ${lessonId} was not found for this course.`, "LESSON_NOT_FOUND");
    this.name = "LessonNotFoundError";
  }
}

export class ResourceNotFoundError extends LessonResourceError {
  constructor(resourceId: string) {
    super(`Lesson resource ${resourceId} was not found.`, "RESOURCE_NOT_FOUND");
    this.name = "ResourceNotFoundError";
  }
}

export class EnrollmentRequiredError extends LessonResourceError {
  constructor() {
    super("Active course enrollment is required to access this resource.", "ENROLLMENT_REQUIRED");
    this.name = "EnrollmentRequiredError";
  }
}

export class InvalidReorderSetError extends LessonResourceError {
  constructor() {
    super(
      "Ordered IDs must match all active resources for this lesson.",
      "INVALID_REORDER_SET",
    );
    this.name = "InvalidReorderSetError";
  }
}

export function isLessonResourceError(error: unknown): error is LessonResourceError {
  return error instanceof LessonResourceError;
}
