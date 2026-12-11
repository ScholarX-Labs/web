import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  STUDENT_COUNT_DISPLAY_THRESHOLD,
  isBelowStudentCountThreshold,
} from "./counter.constants";

interface InlineEnrollmentBadgeProps {
  count: number | null;
  label?: string;
  underThresholdText?: string;
  className?: string;
}

export function InlineEnrollmentBadge({
  count,
  label = "students",
  underThresholdText,
  className,
}: InlineEnrollmentBadgeProps) {
  if (count === null) {
    return null;
  }

  if (isBelowStudentCountThreshold(count)) {
    return (
      <div className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
        <Users className="w-3.5 h-3.5" />
        <span>{underThresholdText ?? `< ${STUDENT_COUNT_DISPLAY_THRESHOLD} ${label}`}</span>
      </div>
    );
  }

  const displayCount = count >= 10000 
    ? count >= 100000 
      ? `${Math.floor(count / 1000)}K+`
      : `${(count / 1000).toFixed(0)}K+`
    : `${count.toLocaleString()}+`;

  return (
    <div className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <Users className="w-3.5 h-3.5" />
      <span>{displayCount} {label}</span>
    </div>
  );
}
