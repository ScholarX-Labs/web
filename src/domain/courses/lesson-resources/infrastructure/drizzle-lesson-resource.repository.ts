import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import { dbLessons } from "@/db/schema/admin-db.schema";
import { dbSubscriptions } from "@/db/schema/courses-db.schema";
import {
  dbLessonResources,
  type LessonResourceRow,
} from "@/db/schema/lesson-resources.schema";
import type {
  CourseEnrollmentChecker,
  CreateLessonResourceInput,
  IncrementClickTargetResult,
  LessonResourceRecord,
  LessonResourceRepository,
  UpdateLessonResourceInput,
} from "../contracts/lesson-resource.types";

function mapRowToRecord(row: LessonResourceRow): LessonResourceRecord {
  return {
    id: row.id,
    lessonId: row.lessonId,
    title: row.title,
    type: row.type,
    url: row.url,
    description: row.description ?? null,
    sortIndex: row.sortIndex,
    clickCount: row.clickCount,
    lastClickedAt: row.lastClickedAt ?? null,
    archivedAt: row.archivedAt ?? null,
    createdBy: row.createdBy ?? null,
    updatedBy: row.updatedBy ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export class DrizzleLessonResourceRepository implements LessonResourceRepository {
  async verifyLessonInCourse(courseId: string, lessonId: string): Promise<boolean> {
    const rows = await db
      .select({ id: dbLessons.id })
      .from(dbLessons)
      .where(
        and(
          eq(dbLessons.id, lessonId),
          eq(dbLessons.courseId, courseId),
          or(isNull(dbLessons.isArchived), eq(dbLessons.isArchived, false)),
          ne(dbLessons.status, "archived"),
        ),
      )
      .limit(1);

    return rows.length > 0;
  }

  async findById(
    lessonId: string,
    resourceId: string,
  ): Promise<LessonResourceRecord | null> {
    const rows = await db
      .select()
      .from(dbLessonResources)
      .where(
        and(
          eq(dbLessonResources.id, resourceId),
          eq(dbLessonResources.lessonId, lessonId),
        ),
      )
      .limit(1);

    return rows[0] ? mapRowToRecord(rows[0]) : null;
  }

  async listForAdmin(lessonId: string): Promise<{
    active: LessonResourceRecord[];
    archived: LessonResourceRecord[];
  }> {
    const [activeRows, archivedRows] = await Promise.all([
      db
        .select()
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            isNull(dbLessonResources.archivedAt),
          ),
        )
        .orderBy(asc(dbLessonResources.sortIndex), asc(dbLessonResources.createdAt)),
      db
        .select()
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            sql`${dbLessonResources.archivedAt} IS NOT NULL`,
          ),
        )
        .orderBy(desc(dbLessonResources.archivedAt)),
    ]);

    return {
      active: activeRows.map(mapRowToRecord),
      archived: archivedRows.map(mapRowToRecord),
    };
  }

  async listActiveForLearner(lessonId: string): Promise<LessonResourceRecord[]> {
    const rows = await db
      .select()
      .from(dbLessonResources)
      .where(
        and(
          eq(dbLessonResources.lessonId, lessonId),
          isNull(dbLessonResources.archivedAt),
        ),
      )
      .orderBy(asc(dbLessonResources.sortIndex), asc(dbLessonResources.createdAt));

    return rows.map(mapRowToRecord);
  }

  async create(
    lessonId: string,
    input: CreateLessonResourceInput,
    adminId: string,
  ): Promise<LessonResourceRecord> {
    const created = await db.transaction(async (tx) => {
      const [maxRow] = await tx
        .select({
          nextSortIndex: sql<number>`coalesce(max(${dbLessonResources.sortIndex}), -1) + 1`,
        })
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            isNull(dbLessonResources.archivedAt),
          ),
        );

      const [row] = await tx
        .insert(dbLessonResources)
        .values({
          lessonId,
          title: input.title,
          type: input.type,
          url: input.url,
          description: input.description ?? null,
          sortIndex: Number(maxRow?.nextSortIndex ?? 0),
          clickCount: 0,
          createdBy: adminId,
          updatedBy: adminId,
        })
        .returning();

      return row;
    });

    return mapRowToRecord(created);
  }

  async update(
    lessonId: string,
    resourceId: string,
    input: UpdateLessonResourceInput,
    adminId: string,
  ): Promise<LessonResourceRecord | null> {
    const updates: Partial<typeof dbLessonResources.$inferInsert> = {
      updatedBy: adminId,
      updatedAt: new Date(),
    };

    if (input.title !== undefined) updates.title = input.title;
    if (input.type !== undefined) updates.type = input.type;
    if (input.url !== undefined) updates.url = input.url;
    if (input.description !== undefined) updates.description = input.description;

    const rows = await db
      .update(dbLessonResources)
      .set(updates)
      .where(
        and(
          eq(dbLessonResources.id, resourceId),
          eq(dbLessonResources.lessonId, lessonId),
        ),
      )
      .returning();

    return rows[0] ? mapRowToRecord(rows[0]) : null;
  }

  async archive(
    lessonId: string,
    resourceId: string,
    adminId: string,
  ): Promise<LessonResourceRecord | null> {
    const now = new Date();
    const rows = await db
      .update(dbLessonResources)
      .set({
        archivedAt: now,
        updatedBy: adminId,
        updatedAt: now,
      })
      .where(
        and(
          eq(dbLessonResources.id, resourceId),
          eq(dbLessonResources.lessonId, lessonId),
          isNull(dbLessonResources.archivedAt),
        ),
      )
      .returning();

    if (rows[0]) {
      return mapRowToRecord(rows[0]);
    }

    // Idempotent read if the row already belonged to this lesson in archived state.
    return this.findById(lessonId, resourceId);
  }

  async restore(
    lessonId: string,
    resourceId: string,
    adminId: string,
  ): Promise<LessonResourceRecord | null> {
    return db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.id, resourceId),
            eq(dbLessonResources.lessonId, lessonId),
          ),
        )
        .limit(1);

      if (!existing) return null;
      if (!existing.archivedAt) return mapRowToRecord(existing);

      const [maxRow] = await tx
        .select({
          nextSortIndex: sql<number>`coalesce(max(${dbLessonResources.sortIndex}), -1) + 1`,
        })
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            isNull(dbLessonResources.archivedAt),
          ),
        );

      const [restored] = await tx
        .update(dbLessonResources)
        .set({
          archivedAt: null,
          sortIndex: Number(maxRow?.nextSortIndex ?? 0),
          updatedBy: adminId,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(dbLessonResources.id, resourceId),
            eq(dbLessonResources.lessonId, lessonId),
          ),
        )
        .returning();

      return restored ? mapRowToRecord(restored) : null;
    });
  }

  async reorder(
    lessonId: string,
    orderedIds: string[],
    adminId: string,
  ): Promise<boolean> {
    return db.transaction(async (tx) => {
      const activeRows = await tx
        .select({ id: dbLessonResources.id })
        .from(dbLessonResources)
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            isNull(dbLessonResources.archivedAt),
          ),
        );

      if (activeRows.length !== orderedIds.length) {
        return false;
      }

      const activeSet = new Set(activeRows.map((row) => row.id));
      const allMatch = orderedIds.every((id) => activeSet.has(id));
      if (!allMatch) {
        return false;
      }

      const caseWhens = orderedIds.map(
        (id, index) => sql`WHEN ${dbLessonResources.id} = ${id}::uuid THEN ${index}::integer`,
      );

      await tx
        .update(dbLessonResources)
        .set({
          sortIndex: sql`CASE ${sql.join(caseWhens, sql` `)} ELSE ${dbLessonResources.sortIndex} END`,
          updatedBy: adminId,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(dbLessonResources.lessonId, lessonId),
            isNull(dbLessonResources.archivedAt),
            inArray(dbLessonResources.id, orderedIds),
          ),
        );

      return true;
    });
  }

  async incrementClickAndReturnTarget(
    lessonId: string,
    resourceId: string,
  ): Promise<IncrementClickTargetResult | null> {
    const now = new Date();
    const rows = await db
      .update(dbLessonResources)
      .set({
        clickCount: sql`${dbLessonResources.clickCount} + 1`,
        lastClickedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(dbLessonResources.id, resourceId),
          eq(dbLessonResources.lessonId, lessonId),
          isNull(dbLessonResources.archivedAt),
        ),
      )
      .returning({
        id: dbLessonResources.id,
        url: dbLessonResources.url,
        type: dbLessonResources.type,
      });

    return rows[0] ?? null;
  }
}

export class DrizzleCourseEnrollmentChecker implements CourseEnrollmentChecker {
  async isActiveMember(userId: string, courseId: string): Promise<boolean> {
    const rows = await db
      .select({ id: dbSubscriptions.id })
      .from(dbSubscriptions)
      .where(
        and(
          eq(dbSubscriptions.userId, userId),
          eq(dbSubscriptions.courseId, courseId),
          eq(dbSubscriptions.isActive, true),
        ),
      )
      .limit(1);

    return rows.length > 0;
  }
}
