import { CoursesHero } from "@/components/courses/courses-hero";
import { CoursesView } from "@/components/courses/courses-view";
import { createNextCourseDomain, type CourseCategory } from "@/domain/courses";
import { getSession } from "@/lib/dal";
import { ROUTES } from "@/lib/routes";
import type { Course } from "@/types/course.types";

interface BootcampCatalogData {
  courses: Course[];
  categories: CourseCategory[];
}

async function loadBootcampCatalog(): Promise<BootcampCatalogData> {
  try {
    const session = await getSession();
    const courseDomain = createNextCourseDomain();
    const [data, categories] = await Promise.all([
      courseDomain.catalog.list({ page: 1, limit: 9 }, session?.user.id),
      courseDomain.catalog.listCategories(),
    ]);

    return {
      courses: data.items ?? [],
      categories: categories ?? [],
    };
  } catch (error) {
    console.warn("[BootcampPageView] Failed to load BootCamps catalog:", error);
    return {
      courses: [],
      categories: [],
    };
  }
}

export async function BootcampPageView() {
  const { courses, categories } = await loadBootcampCatalog();

  return (
    <div className="w-full flex flex-col pb-10">
      <CoursesHero categories={categories} translationNamespace="bootcamp" />
      <CoursesView
        courses={courses}
        categories={categories}
        translationNamespace="bootcamp"
        seeMoreHref={ROUTES.BOOTCAMP}
      />
    </div>
  );
}
