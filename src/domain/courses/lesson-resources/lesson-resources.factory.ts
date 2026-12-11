import { createAuditLogger } from "@/domain/admin/infrastructure/audit/audit-logger";
import { ANALYTICS_EVENTS } from "@/lib/executive/analytics/constants";
import { recordAnalyticsEvent } from "@/lib/executive/record-analytics-event";
import type {
  LessonResourcesService,
  ResourceClickAnalyticsEvent,
  ResourceClickAnalyticsSink,
} from "./contracts/lesson-resource.types";
import { DefaultLessonResourcesService } from "./application/lesson-resources.service";
import {
  DrizzleCourseEnrollmentChecker,
  DrizzleLessonResourceRepository,
} from "./infrastructure/drizzle-lesson-resource.repository";

class ExecutiveResourceClickAnalyticsSink implements ResourceClickAnalyticsSink {
  async recordClick(event: ResourceClickAnalyticsEvent): Promise<void> {
    await recordAnalyticsEvent({
      eventType: ANALYTICS_EVENTS.LESSON_RESOURCE_CLICK,
      userId: event.userId,
      entityType: "lesson_resource",
      entityId: event.resourceId,
      metadata: {
        courseId: event.courseId,
        lessonId: event.lessonId,
        resourceType: event.resourceType,
        destinationHost: event.destinationHost,
      },
    });
  }
}

let cachedService: LessonResourcesService | null = null;

export function createLessonResourcesService(): LessonResourcesService {
  if (!cachedService) {
    cachedService = new DefaultLessonResourcesService(
      new DrizzleLessonResourceRepository(),
      new DrizzleCourseEnrollmentChecker(),
      new ExecutiveResourceClickAnalyticsSink(),
      createAuditLogger(),
    );
  }
  return cachedService;
}
