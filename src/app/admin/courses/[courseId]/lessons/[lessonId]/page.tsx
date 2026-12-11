import Link from "next/link";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { z } from "zod";
import { db } from "@/db";
import { dbLessons } from "@/db/schema/admin-db.schema";
import { dbCourses } from "@/db/schema/courses-db.schema";
import {
  LessonContentTabs,
  type LessonContentTab,
} from "@/components/admin/resources/lesson-content-tabs";

interface LessonPageProps {
  params: Promise<{
    courseId: string;
    lessonId: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

const uuidSchema = z.string().uuid();

async function getLessonHeaderContext(courseId: string, lessonId: string) {
  if (
    !uuidSchema.safeParse(courseId).success ||
    !uuidSchema.safeParse(lessonId).success
  ) {
    return null;
  }

  try {
    const [row] = await db
      .select({
        courseTitle: dbCourses.title,
        lessonTitle: dbLessons.title,
      })
      .from(dbLessons)
      .innerJoin(dbCourses, eq(dbLessons.courseId, dbCourses.id))
      .where(and(eq(dbLessons.id, lessonId), eq(dbLessons.courseId, courseId)))
      .limit(1);

    return row ?? null;
  } catch {
    return null;
  }
}

export default async function AdminLessonPage({
  params,
  searchParams,
}: LessonPageProps) {
  const [{ courseId, lessonId }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);

  const context = await getLessonHeaderContext(courseId, lessonId);
  const initialTab: LessonContentTab =
    resolvedSearchParams.tab === "resources" ? "resources" : "tasks";

  return (
    <div className="p-8 space-y-8 max-w-6xl">
      <div className="space-y-3">
        <Link
          href={`/admin/courses/${courseId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>{context?.courseTitle ? `Back to ${context.courseTitle}` : "Back to Course"}</span>
        </Link>

        <div>
          <h1 className="text-3xl font-[1000] text-slate-900 tracking-tight">
            {context?.lessonTitle ?? "Lesson Content"}
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1.5">
            Manage graded tasks and external reference resources for this lesson.
          </p>
        </div>
      </div>

      <LessonContentTabs
        courseId={courseId}
        lessonId={lessonId}
        initialTab={initialTab}
      />
    </div>
  );
}
