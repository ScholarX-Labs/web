import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { user as dbUsers } from "@/db/schema/auth-schema";
import { dbLessons } from "@/db/schema/admin-db.schema";
import { coursesSchema } from "./namespaces";

export const LESSON_RESOURCE_TYPES = [
  "pdf",
  "slides",
  "document",
  "video",
  "link",
] as const;

export type LessonResourceType = (typeof LESSON_RESOURCE_TYPES)[number];

/**
 * External reference links attached to individual lessons.
 * Ordered deterministically by (sort_index ASC, created_at ASC) across active rows.
 */
export const dbLessonResources = coursesSchema.table(
  "lesson_resources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => dbLessons.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 255 }).notNull(),
    type: varchar("type", { length: 24 })
      .$type<LessonResourceType>()
      .notNull(),
    url: varchar("url", { length: 2048 }).notNull(),
    description: text("description"),
    sortIndex: integer("sort_index").notNull().default(0),
    clickCount: integer("click_count").notNull().default(0),
    lastClickedAt: timestamp("last_clicked_at"),
    archivedAt: timestamp("archived_at"),
    createdBy: text("created_by").references(() => dbUsers.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => dbUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => ({
    lessonActiveSortIdx: index("lesson_resources_lesson_active_sort_idx")
      .on(table.lessonId, table.sortIndex)
      .where(sql`${table.archivedAt} IS NULL`),
    lessonArchivedIdx: index("lesson_resources_lesson_archived_idx").on(
      table.lessonId,
      table.archivedAt,
    ),
    clickCountNonNegativeChk: check(
      "lesson_resources_click_count_chk",
      sql`${table.clickCount} >= 0`,
    ),
  }),
);

export type LessonResourceRow = typeof dbLessonResources.$inferSelect;
export type NewLessonResourceRow = typeof dbLessonResources.$inferInsert;
