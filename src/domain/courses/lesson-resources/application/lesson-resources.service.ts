import type { AuditLogEntry } from "@/domain/admin/infrastructure/audit/audit-logger";
import type {
  AdminLessonResourceDto,
  AdminLessonResourceListResult,
  AdminMutationContext,
  CourseEnrollmentChecker,
  CreateLessonResourceInput,
  LearnerLessonResourceViewModel,
  LessonResourceRecord,
  LessonResourceRepository,
  LessonResourcesService,
  OpenLearnerResourceInput,
  OpenLearnerResourceResult,
  ResourceClickAnalyticsSink,
  UpdateLessonResourceInput,
} from "../contracts/lesson-resource.types";
import {
  extractDestinationHost,
  mapRecordToAdminDto,
  mapRecordToLearnerViewModel,
} from "../models/lesson-resource.schemas";
import {
  EnrollmentRequiredError,
  InvalidReorderSetError,
  LessonNotFoundError,
  ResourceNotFoundError,
} from "./lesson-resource.errors";

export interface LessonResourceAuditLogger {
  log(entry: AuditLogEntry): Promise<void>;
}

const AUDIT_ENTITY_TYPE = "lesson_resource";

function summarizeRecordForAudit(record: LessonResourceRecord): Record<string, unknown> {
  return {
    lessonId: record.lessonId,
    title: record.title,
    type: record.type,
    destinationHost: extractDestinationHost(record.url),
    sortIndex: record.sortIndex,
    clickCount: record.clickCount,
    archivedAt: record.archivedAt ? record.archivedAt.toISOString() : null,
  };
}

export class DefaultLessonResourcesService implements LessonResourcesService {
  constructor(
    private readonly repository: LessonResourceRepository,
    private readonly enrollmentChecker: CourseEnrollmentChecker,
    private readonly analyticsSink: ResourceClickAnalyticsSink,
    private readonly auditLogger: LessonResourceAuditLogger,
  ) {}

  private async assertLessonInCourse(courseId: string, lessonId: string): Promise<void> {
    const exists = await this.repository.verifyLessonInCourse(courseId, lessonId);
    if (!exists) {
      throw new LessonNotFoundError(lessonId);
    }
  }

  private async logAudit(
    ctx: AdminMutationContext,
    action: string,
    entityId: string,
    payload: {
      before?: Record<string, unknown>;
      after?: Record<string, unknown>;
    },
  ): Promise<void> {
    await this.auditLogger.log({
      adminId: ctx.adminId,
      action,
      entityType: AUDIT_ENTITY_TYPE,
      entityId,
      before: payload.before,
      after: payload.after,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });
  }

  async listForAdmin(
    courseId: string,
    lessonId: string,
  ): Promise<AdminLessonResourceListResult> {
    await this.assertLessonInCourse(courseId, lessonId);
    const { active, archived } = await this.repository.listForAdmin(lessonId);

    return {
      active: active.map(mapRecordToAdminDto),
      archived: archived.map(mapRecordToAdminDto),
    };
  }

  async createForAdmin(
    courseId: string,
    lessonId: string,
    input: CreateLessonResourceInput,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto> {
    await this.assertLessonInCourse(courseId, lessonId);
    const created = await this.repository.create(lessonId, input, ctx.adminId);

    await this.logAudit(ctx, "lesson_resource.create", created.id, {
      after: { courseId, ...summarizeRecordForAudit(created) },
    });

    return mapRecordToAdminDto(created);
  }

  async updateForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    input: UpdateLessonResourceInput,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto> {
    await this.assertLessonInCourse(courseId, lessonId);

    const before = await this.repository.findById(lessonId, resourceId);
    if (!before) {
      throw new ResourceNotFoundError(resourceId);
    }

    const updated = await this.repository.update(
      lessonId,
      resourceId,
      input,
      ctx.adminId,
    );
    if (!updated) {
      throw new ResourceNotFoundError(resourceId);
    }

    await this.logAudit(ctx, "lesson_resource.update", updated.id, {
      before: { courseId, ...summarizeRecordForAudit(before) },
      after: { courseId, ...summarizeRecordForAudit(updated) },
    });

    return mapRecordToAdminDto(updated);
  }

  async archiveForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto> {
    await this.assertLessonInCourse(courseId, lessonId);

    const before = await this.repository.findById(lessonId, resourceId);
    if (!before) {
      throw new ResourceNotFoundError(resourceId);
    }

    const archived = await this.repository.archive(
      lessonId,
      resourceId,
      ctx.adminId,
    );
    if (!archived) {
      throw new ResourceNotFoundError(resourceId);
    }

    if (!before.archivedAt) {
      await this.logAudit(ctx, "lesson_resource.archive", archived.id, {
        before: { courseId, ...summarizeRecordForAudit(before) },
        after: { courseId, ...summarizeRecordForAudit(archived) },
      });
    }

    return mapRecordToAdminDto(archived);
  }

  async restoreForAdmin(
    courseId: string,
    lessonId: string,
    resourceId: string,
    ctx: AdminMutationContext,
  ): Promise<AdminLessonResourceDto> {
    await this.assertLessonInCourse(courseId, lessonId);

    const before = await this.repository.findById(lessonId, resourceId);
    if (!before) {
      throw new ResourceNotFoundError(resourceId);
    }

    const restored = await this.repository.restore(
      lessonId,
      resourceId,
      ctx.adminId,
    );
    if (!restored) {
      throw new ResourceNotFoundError(resourceId);
    }

    if (before.archivedAt) {
      await this.logAudit(ctx, "lesson_resource.restore", restored.id, {
        before: { courseId, ...summarizeRecordForAudit(before) },
        after: { courseId, ...summarizeRecordForAudit(restored) },
      });
    }

    return mapRecordToAdminDto(restored);
  }

  async reorderForAdmin(
    courseId: string,
    lessonId: string,
    orderedIds: string[],
    ctx: AdminMutationContext,
  ): Promise<void> {
    await this.assertLessonInCourse(courseId, lessonId);

    const reordered = await this.repository.reorder(
      lessonId,
      orderedIds,
      ctx.adminId,
    );
    if (!reordered) {
      throw new InvalidReorderSetError();
    }

    await this.logAudit(ctx, "lesson_resource.reorder", lessonId, {
      after: { courseId, lessonId, orderedIds },
    });
  }

  async listActiveForLearner(
    courseId: string,
    lessonId: string,
  ): Promise<LearnerLessonResourceViewModel[]> {
    const records = await this.repository.listActiveForLearner(lessonId);
    return records.map((record) => mapRecordToLearnerViewModel(record, courseId));
  }

  async openLearnerResource(
    input: OpenLearnerResourceInput,
  ): Promise<OpenLearnerResourceResult> {
    const lessonValid = await this.repository.verifyLessonInCourse(
      input.courseId,
      input.lessonId,
    );
    if (!lessonValid) {
      throw new LessonNotFoundError(input.lessonId);
    }

    const enrolled = await this.enrollmentChecker.isActiveMember(
      input.userId,
      input.courseId,
    );
    if (!enrolled) {
      throw new EnrollmentRequiredError();
    }

    const target = await this.repository.incrementClickAndReturnTarget(
      input.lessonId,
      input.resourceId,
    );
    if (!target) {
      throw new ResourceNotFoundError(input.resourceId);
    }

    const destinationHost = extractDestinationHost(target.url);

    // Non-blocking executive analytics logging; never transmits raw URL query strings/tokens.
    void this.analyticsSink.recordClick({
      userId: input.userId,
      courseId: input.courseId,
      lessonId: input.lessonId,
      resourceId: target.id,
      resourceType: target.type,
      destinationHost,
    });

    return {
      redirectUrl: target.url,
      resourceId: target.id,
      resourceType: target.type,
      destinationHost,
    };
  }
}
