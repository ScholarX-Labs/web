import { LESSON_RESOURCE_TYPES, type LessonResourceType } from "@/db/schema/lesson-resources.schema";

export { LESSON_RESOURCE_TYPES };
export type { LessonResourceType };

/**
 * Canonical stored entity shape returned by the persistence layer.
 */
export interface LessonResourceRecord {
  id: string;
  lessonId: string;
  title: string;
  type: LessonResourceType;
  url: string;
  description: string | null;
  sortIndex: number;
  clickCount: number;
  lastClickedAt: Date | null;
  archivedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Admin-facing DTO (includes raw URL, click counter, and archive metadata).
 */
export interface AdminLessonResourceDto {
  id: string;
  lessonId: string;
  title: string;
  type: LessonResourceType;
  url: string;
  destinationHost: string;
  description: string | null;
  sortIndex: number;
  clickCount: number;
  lastClickedAt: string | null;
  archivedAt: string | null;
  createdBy: string | null;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLessonResourceListResult {
  active: AdminLessonResourceDto[];
  archived: AdminLessonResourceDto[];
}

/**
 * Learner-facing view model. Intentionally omits raw URL and admin telemetry.
 */
export interface LearnerLessonResourceViewModel {
  id: string;
  title: string;
  type: LessonResourceType;
  description: string | null;
  destinationHost: string;
  openHref: string;
  sortIndex: number;
}

export interface CreateLessonResourceInput {
  title: string;
  type: LessonResourceType;
  url: string;
  description?: string | null;
}

export interface UpdateLessonResourceInput {
  title?: string;
  type?: LessonResourceType;
  url?: string;
  description?: string | null;
}

export interface AdminMutationContext {
  adminId: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface OpenLearnerResourceInput {
  userId: string;
  courseId: string;
  lessonId: string;
  resourceId: string;
}

export interface OpenLearnerResourceResult {
  redirectUrl: string;
  resourceId: string;
  resourceType: LessonResourceType;
  destinationHost: string;
}

export interface IncrementClickTargetResult {
  id: string;
  url: string;
  type: LessonResourceType;
}

export interface LessonResourceRepository {
  verifyLessonInCourse(courseId: string, lessonId: string): Promise<boolean>;
  findById(lessonId: string, resourceId: string): Promise<LessonResourceRecord | null>;
  listForAdmin(lessonId: string): Promise<{
    active: LessonResourceRecord[];
    archived: LessonResourceRecord[];
  }>;
  listActiveForLearner(lessonId: string): Promise<LessonResourceRecord[]>;
  create(
    lessonId: string,
    input: CreateLessonResourceInput,
    adminId: string,
  ): Promise<LessonResourceRecord>;
  update(
    lessonId: string,
    resourceId: string,
    input: UpdateLessonResourceInput,
    adminId: string,
  ): Promise<LessonResourceRecord | null>;
  archive(
    lessonId: string,
    resourceId: string,
    adminId: string,
  ): Promise<LessonResourceRecord | null>;
  restore(
    lessonId: string,
    resourceId: string,
    adminId: string,
  ): Promise<LessonResourceRecord | null>;
  reorder(lessonId: string, orderedIds: string[], adminId: string): Promise<boolean>;
  incrementClickAndReturnTarget(
    lessonId: string,
    resourceId: string,
  ): Promise<IncrementClickTargetResult | null>;
}

export interface CourseEnrollmentChecker {
  isActiveMember(userId: string, courseId: string): Promise<boolean>;
}

export interface ResourceClickAnalyticsEvent {
  userId: string;
  courseId: string;
  lessonId: string;
  resourceId: string;
  resourceType: LessonResourceType;
  destinationHost: string;
}

export interface ResourceClickAnalyticsSink {
  recordClick(event: ResourceClickAnalyticsEvent): Promise<void>;
}

export interface LessonResourcesService {
  listForAdmin(courseId: string, lessonId: string): Promise<AdminLessonResourceListResult>;
  createForAdmin(
    courseId: string,
    lessonId: string,
    input: CreateLessonResourceInput,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto>;
  updateForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    input: UpdateLessonResourceInput,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto>;
  archiveForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto>;
  restoreForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto>;
  reorderForAdmin(
    courseId: string,
    lessonId: string,
    orderedIds: string[],
    ctx: AdminMutationContext,
  ): Promise<void>;
  listActiveForLearner(courseId: string, lessonId: string): Promise<LearnerLessonResourceViewModel[]>;
  openLearnerResource(input: OpenLearnerResourceInput): Promise<OpenLearnerResourceResult>;
}
