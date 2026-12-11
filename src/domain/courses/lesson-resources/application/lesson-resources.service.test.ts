import assert from "node:assert/strict";
import test from "node:test";
import type { AuditLogEntry } from "@/domain/admin/infrastructure/audit/audit-logger";
import type {
  CourseEnrollmentChecker,
  LessonResourceRecord,
  LessonResourceRepository,
  ResourceClickAnalyticsEvent,
  ResourceClickAnalyticsSink,
} from "../contracts/lesson-resource.types";
import {
  EnrollmentRequiredError,
  InvalidReorderSetError,
  LessonNotFoundError,
  ResourceNotFoundError,
} from "./lesson-resource.errors";
import { DefaultLessonResourcesService } from "./lesson-resources.service";

const COURSE_ID = "11111111-1111-4111-8111-111111111111";
const LESSON_ID = "22222222-2222-4222-8222-222222222222";
const RESOURCE_ID = "33333333-3333-4333-8333-333333333333";

function makeRecord(overrides: Partial<LessonResourceRecord> = {}): LessonResourceRecord {
  const now = new Date("2026-12-03T10:00:00.000Z");
  return {
    id: RESOURCE_ID,
    lessonId: LESSON_ID,
    title: "Slide Deck",
    type: "slides",
    url: "https://drive.google.com/file/d/abc/view?resourcekey=top-secret",
    description: "Cohort slides",
    sortIndex: 0,
    clickCount: 14,
    lastClickedAt: null,
    archivedAt: null,
    createdBy: "admin-1",
    updatedBy: "admin-1",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function createTestHarness(options?: {
  lessonInCourse?: boolean;
  enrolled?: boolean;
  repoOverrides?: Partial<LessonResourceRepository>;
}) {
  const auditLogs: AuditLogEntry[] = [];
  const analyticsEvents: ResourceClickAnalyticsEvent[] = [];

  let stored = makeRecord();

  const repository: LessonResourceRepository = {
    verifyLessonInCourse: async () => options?.lessonInCourse ?? true,
    findById: async (_lessonId, resourceId) =>
      stored.id === resourceId ? stored : null,
    listForAdmin: async () => ({
      active: stored.archivedAt ? [] : [stored],
      archived: stored.archivedAt ? [stored] : [],
    }),
    listActiveForLearner: async () => (stored.archivedAt ? [] : [stored]),
    create: async (lessonId, input, adminId) => {
      stored = makeRecord({
        lessonId,
        title: input.title,
        type: input.type,
        url: input.url,
        description: input.description ?? null,
        clickCount: 0,
        createdBy: adminId,
        updatedBy: adminId,
      });
      return stored;
    },
    update: async (_lessonId, resourceId, input, adminId) => {
      if (stored.id !== resourceId) return null;
      stored = {
        ...stored,
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.type !== undefined ? { type: input.type } : {}),
        ...(input.url !== undefined ? { url: input.url } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        updatedBy: adminId,
      };
      return stored;
    },
    archive: async (_lessonId, resourceId, adminId) => {
      if (stored.id !== resourceId) return null;
      stored = { ...stored, archivedAt: new Date("2026-12-03T11:00:00.000Z"), updatedBy: adminId };
      return stored;
    },
    restore: async (_lessonId, resourceId, adminId) => {
      if (stored.id !== resourceId) return null;
      stored = { ...stored, archivedAt: null, sortIndex: 3, updatedBy: adminId };
      return stored;
    },
    reorder: async () => true,
    incrementClickAndReturnTarget: async (_lessonId, resourceId) => {
      if (stored.id !== resourceId || stored.archivedAt !== null) return null;
      stored = { ...stored, clickCount: stored.clickCount + 1 };
      return { id: stored.id, url: stored.url, type: stored.type };
    },
    ...options?.repoOverrides,
  };

  const enrollmentChecker: CourseEnrollmentChecker = {
    isActiveMember: async () => options?.enrolled ?? true,
  };

  const analyticsSink: ResourceClickAnalyticsSink = {
    recordClick: async (event) => {
      analyticsEvents.push(event);
    },
  };

  const service = new DefaultLessonResourcesService(
    repository,
    enrollmentChecker,
    analyticsSink,
    {
      log: async (entry) => {
        auditLogs.push(entry);
      },
    },
  );

  return { service, auditLogs, analyticsEvents, getStored: () => stored };
}

test("admin operations reject lessons not belonging to the course", async () => {
  const { service } = createTestHarness({ lessonInCourse: false });

  await assert.rejects(
    () => service.listForAdmin(COURSE_ID, LESSON_ID),
    LessonNotFoundError,
  );
});

test("archive and restore preserve clickCount and emit sanitized audit logs", async () => {
  const { service, auditLogs } = createTestHarness();

  const archived = await service.archiveForAdmin(COURSE_ID, LESSON_ID, RESOURCE_ID, {
    adminId: "admin-1",
  });
  assert.equal(archived.clickCount, 14);
  assert.ok(archived.archivedAt !== null);

  const restored = await service.restoreForAdmin(COURSE_ID, LESSON_ID, RESOURCE_ID, {
    adminId: "admin-1",
  });
  assert.equal(restored.clickCount, 14);
  assert.equal(restored.archivedAt, null);
  assert.equal(restored.sortIndex, 3);

  assert.equal(auditLogs.length, 2);
  assert.equal(auditLogs[0].action, "lesson_resource.archive");
  assert.equal(auditLogs[1].action, "lesson_resource.restore");
  assert.equal(auditLogs[0].after?.destinationHost, "drive.google.com");
  assert.equal(JSON.stringify(auditLogs).includes("top-secret"), false);
});

test("reorderForAdmin throws InvalidReorderSetError when active set mismatches", async () => {
  const { service } = createTestHarness({
    repoOverrides: { reorder: async () => false },
  });

  await assert.rejects(
    () =>
      service.reorderForAdmin(COURSE_ID, LESSON_ID, [RESOURCE_ID], {
        adminId: "admin-1",
      }),
    InvalidReorderSetError,
  );
});

test("listActiveForLearner maps safe view models without raw external URL", async () => {
  const { service } = createTestHarness();
  const items = await service.listActiveForLearner(COURSE_ID, LESSON_ID);

  assert.equal(items.length, 1);
  assert.equal(items[0].destinationHost, "drive.google.com");
  assert.equal(
    items[0].openHref,
    `/api/courses/${COURSE_ID}/lessons/${LESSON_ID}/resources/${RESOURCE_ID}/open`,
  );
  assert.equal("url" in items[0], false);
});

test("openLearnerResource rejects unenrolled learners without incrementing clicks", async () => {
  const { service, analyticsEvents, getStored } = createTestHarness({ enrolled: false });

  await assert.rejects(
    () =>
      service.openLearnerResource({
        userId: "user-1",
        courseId: COURSE_ID,
        lessonId: LESSON_ID,
        resourceId: RESOURCE_ID,
      }),
    EnrollmentRequiredError,
  );

  assert.equal(getStored().clickCount, 14);
  assert.equal(analyticsEvents.length, 0);
});

test("openLearnerResource rejects archived resources with ResourceNotFoundError", async () => {
  const { service } = createTestHarness({
    repoOverrides: { incrementClickAndReturnTarget: async () => null },
  });

  await assert.rejects(
    () =>
      service.openLearnerResource({
        userId: "user-1",
        courseId: COURSE_ID,
        lessonId: LESSON_ID,
        resourceId: RESOURCE_ID,
      }),
    ResourceNotFoundError,
  );
});

test("openLearnerResource increments clickCount and logs sanitized analytics metadata", async () => {
  const { service, analyticsEvents, getStored } = createTestHarness();

  const result = await service.openLearnerResource({
    userId: "user-1",
    courseId: COURSE_ID,
    lessonId: LESSON_ID,
    resourceId: RESOURCE_ID,
  });

  assert.equal(
    result.redirectUrl,
    "https://drive.google.com/file/d/abc/view?resourcekey=top-secret",
  );
  assert.equal(result.destinationHost, "drive.google.com");
  assert.equal(getStored().clickCount, 15);

  assert.equal(analyticsEvents.length, 1);
  assert.deepEqual(analyticsEvents[0], {
    userId: "user-1",
    courseId: COURSE_ID,
    lessonId: LESSON_ID,
    resourceId: RESOURCE_ID,
    resourceType: "slides",
    destinationHost: "drive.google.com",
  });
});
