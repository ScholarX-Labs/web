"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatedCounter } from "./animated-counter";
import { ActivityBadge } from "./activity-badge";
import { Star, Users } from "lucide-react";
import type { CourseMetrics } from "@/domain/courses/contracts/course-metrics.contract";
import { useTranslations } from "next-intl";
import {
  STUDENT_COUNT_DISPLAY_THRESHOLD,
  isBelowStudentCountThreshold,
} from "./counter.constants";

interface CourseCountersDisplayProps {
  initialMetrics: CourseMetrics;
  variant?: "default" | "hero";
}

export function CourseCountersDisplay({
  initialMetrics,
  variant = "default",
}: CourseCountersDisplayProps) {
  const t = useTranslations("courses.card");
  const previousEnrollmentRef = useRef(initialMetrics.enrollmentCount);
  const [enrollmentDiff, setEnrollmentDiff] = useState(0);

  const { data: metrics, isSuccess } = useQuery({
    queryKey: ["course-counters", initialMetrics.courseId],
    queryFn: async () => {
      const res = await fetch(`/api/courses/${initialMetrics.courseId}/counters`);
      if (!res.ok) throw new Error("Failed to fetch counters");
      return res.json() as Promise<CourseMetrics>;
    },
    initialData: initialMetrics,
    refetchInterval: 30000, // Poll every 30 seconds
    staleTime: 10000,
  });

  useEffect(() => {
    if (isSuccess && metrics.enrollmentCount !== previousEnrollmentRef.current) {
      setEnrollmentDiff(metrics.enrollmentCount - previousEnrollmentRef.current);
      previousEnrollmentRef.current = metrics.enrollmentCount;
    }
  }, [metrics.enrollmentCount, isSuccess]);

  const isBelowThreshold = isBelowStudentCountThreshold(metrics.enrollmentCount);

  if (variant === "hero") {
    return (
      <>
        {metrics.averageRating !== undefined && metrics.ratingCount !== undefined && (
          <div className="flex items-center gap-1.5 text-amber-400">
            <Star className="w-4 h-4 fill-amber-400" />
            <AnimatedCounter
              value={metrics.averageRating}
              label=""
              className="text-white"
              layout="inline"
              abbreviated={false}
            />
            <span className="text-slate-400">
              (
              <AnimatedCounter
                value={metrics.ratingCount}
                label=""
                className="inline"
                layout="inline"
                abbreviated={false}
              />
              {" reviews)"}
            </span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Users className="w-4 h-4 text-slate-400" />
          <div className="flex items-center">
            {isBelowThreshold ? (
              <span>
                {t("studentsCountUnderThreshold", {
                  threshold: STUDENT_COUNT_DISPLAY_THRESHOLD,
                })}
              </span>
            ) : (
              <>
                <AnimatedCounter
                  value={metrics.enrollmentCount}
                  label="enrolled"
                  className="inline"
                  layout="inline"
                  abbreviated={true}
                />
                <ActivityBadge increment={enrollmentDiff} />
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex gap-8 py-4">
      <div className="flex flex-col">
        <div className="flex items-center">
          {isBelowThreshold ? (
            <span className="text-3xl font-bold">
              {t("studentsCountUnderThreshold", {
                threshold: STUDENT_COUNT_DISPLAY_THRESHOLD,
              })}
            </span>
          ) : (
            <>
              <AnimatedCounter
                value={metrics.enrollmentCount}
                label="students enrolled"
                className="text-3xl font-bold"
                abbreviated={true}
              />
              <ActivityBadge increment={enrollmentDiff} />
            </>
          )}
        </div>
      </div>
      {metrics.ratingCount !== undefined && (
        <div className="flex flex-col">
          <AnimatedCounter
            value={metrics.ratingCount}
            label="reviews"
            className="text-3xl font-bold"
            abbreviated={false}
          />
        </div>
      )}
      {metrics.averageRating !== undefined && (
        <div className="flex flex-col">
          <AnimatedCounter
            value={metrics.averageRating}
            label="average rating"
            suffix="/5"
            className="text-3xl font-bold"
            abbreviated={false}
          />
        </div>
      )}
    </div>
  );
}
