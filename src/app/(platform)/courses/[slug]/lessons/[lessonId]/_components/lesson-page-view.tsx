import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LessonLayoutShell } from "./lesson-layout-shell";
import { LessonHeader } from "./lesson-header";
import { LessonClientBridge } from "./lesson-client-bridge";
import { createNextCourseDomain } from "@/domain/courses";
import {
  createLessonResourcesService,
  type LearnerLessonResourceViewModel,
} from "@/domain/courses/lesson-resources";
import type { LearnerCertificateLinkDto } from "@/domain/certificates/application/certificate-verification-query.service";
import { isNextCourseError } from "@/domain/courses/application/next-course.errors";
import { getSession, requireSession } from "@/lib/dal";
import { ensureCourseCompletionCertificate } from "@/lib/certificates/course-certificate-repair";
import type { Metadata } from "next";

export interface LessonPageViewParams {
  slug: string;
  lessonId: string;
}

export async function generateLessonMetadata(
  params: LessonPageViewParams,
): Promise<Metadata> {
  const { slug, lessonId } = params;
  try {
    const session = await getSession();
    const courseDomain = createNextCourseDomain();
    const lessonData = await courseDomain.catalog.getLesson(
      slug,
      lessonId,
      session?.user.id,
    );
    return {
      title: `${lessonData.currentLesson.title} | ScholarX`,
      description: `Lesson: ${lessonData.currentLesson.title} — ${lessonData.course.title}`,
    };
  } catch {
    return {
      title: "Lesson | ScholarX",
      description: "Premium course lesson viewer.",
    };
  }
}

interface LessonPageViewProps {
  slug: string;
  lessonId: string;
}

export async function LessonPageView({
  slug,
  lessonId,
}: LessonPageViewProps) {
  const session = await requireSession();
  const courseDomain = createNextCourseDomain();

  let lessonData;
  try {
    lessonData = await courseDomain.catalog.getLesson(
      slug,
      lessonId,
      session.user.id,
    );
  } catch (error) {
    if (isNextCourseError(error) && error.statusCode === 404) {
      notFound();
    }

    throw error;
  }

  if (lessonData.currentLesson.isLocked) {
    notFound();
  }

  const currentLesson = lessonData.currentLesson;
  const allLessons = lessonData.allLessons;
  const lessonIndex = allLessons.findIndex((l) => l.id === currentLesson.id);
  const canonicalCourseSlug = lessonData.course.slug;

  const [certificateResult, resourcesResult] = await Promise.allSettled([
    ensureCourseCompletionCertificate({
      userId: session.user.id,
      courseId: lessonData.course.id,
      courseTitle: lessonData.course.title,
      recipientName:
        session.user.name ?? session.user.email ?? "ScholarX Learner",
      recipientEmail: session.user.email,
    }),
    createLessonResourcesService().listActiveForLearner(
      lessonData.course.id,
      currentLesson.id,
    ),
  ]);

  let certificateLink: LearnerCertificateLinkDto | null = null;
  if (certificateResult.status === "fulfilled") {
    certificateLink = certificateResult.value;
  } else {
    console.error("[LessonPage] Certificate repair guard failed:", certificateResult.reason);
  }

  let resources: LearnerLessonResourceViewModel[] = [];
  if (resourcesResult.status === "fulfilled") {
    resources = resourcesResult.value;
  } else {
    console.error("[LessonPage] Lesson resources load failed:", resourcesResult.reason);
  }

  return (
    <LessonLayoutShell
      lessonKey={currentLesson.id}
      lessonId={currentLesson.id}
      courseSlug={canonicalCourseSlug}
    >
      <div
        key="ambient-mesh"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[#060A14]" />
        <div className="absolute -top-[18%] -start-[8%] h-[75vh] w-[75vh] rounded-full bg-[radial-gradient(circle,rgba(51,153,204,0.14),transparent_65%)] blur-3xl" />
        <div className="absolute -bottom-[15%] end-[5%] h-[55vh] w-[55vh] rounded-full bg-[radial-gradient(circle,rgba(255,106,58,0.06),transparent_68%)] blur-3xl" />
      </div>

      <div
        key="lesson-content"
        className="relative z-10 flex min-h-[100dvh] flex-col font-sans text-white"
      >
        <LessonHeader
          slug={canonicalCourseSlug}
          courseTitle={lessonData.course.title}
          lessonTitle={currentLesson.title}
          isCompleted={Boolean(currentLesson.isCompleted)}
        />

        <Suspense fallback={<LessonLoadingSkeleton />}>
          <LessonClientBridge
            lessonId={currentLesson.id}
            courseSlug={canonicalCourseSlug}
            courseId={lessonData.course.id}
            courseTitle={lessonData.course.title}
            lessonTitle={currentLesson.title}
            lessonDescription={currentLesson.description}
            lessonContent={currentLesson.content}
            duration={currentLesson.duration}
            lessonIndex={lessonIndex + 1}
            totalLessons={allLessons.length}
            prevLesson={allLessons[lessonIndex - 1]}
            nextLesson={allLessons[lessonIndex + 1]}
            lessons={allLessons}
            resources={resources}
            initialIsCompleted={Boolean(currentLesson.isCompleted)}
            certificateLink={certificateLink}
          />
        </Suspense>
      </div>
    </LessonLayoutShell>
  );
}

function LessonLoadingSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1800px] flex-1 animate-pulse flex-col gap-6 p-6 lg:flex-row lg:p-8">
      <div className="flex flex-1 flex-col gap-6">
        <div className="aspect-video w-full rounded-3xl border border-white/[0.08] bg-white/[0.04]" />
        <div className="h-44 w-full rounded-2xl border border-white/[0.08] bg-white/[0.04]" />
      </div>
      <div className="hidden w-80 rounded-3xl border border-white/[0.08] bg-white/[0.04] lg:block xl:w-96" />
    </div>
  );
}
