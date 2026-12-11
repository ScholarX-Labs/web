"use client";

import { useUiStore } from "@/stores/ui.store";
import { LatestCoursesSection } from "./latest-courses-section";
import { CoursesFilterSection } from "./courses-filter-section";
import type { Course } from "@/types/course.types";
import type { CourseCategory } from "@/domain/courses";
import { ROUTES } from "@/lib/routes";

interface CoursesViewProps {
  courses: Course[];
  categories: CourseCategory[];
  translationNamespace?: "courses" | "bootcamp";
  seeMoreHref?: string;
}

export function CoursesView({
  courses,
  categories,
  translationNamespace = "courses",
  seeMoreHref = ROUTES.COURSES,
}: CoursesViewProps) {
  const { courseSearch, activeCourseFilters } = useUiStore();
  
  const isFiltering = courseSearch.trim().length > 0 || activeCourseFilters.length > 0;

  if (isFiltering) {
    return (
      <CoursesFilterSection
        courses={courses}
        categories={categories}
        translationNamespace={translationNamespace}
      />
    );
  }

  return (
    <LatestCoursesSection
      courses={courses}
      translationNamespace={translationNamespace}
      seeMoreHref={seeMoreHref}
    />
  );
}
