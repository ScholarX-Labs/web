import {
  BookOpen,
  FileText,
  Link2,
  Presentation,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { LessonResourceType } from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";

export interface ResourceTypeMeta {
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
  lightBadgeClass: string;
  darkColorClass: string;
  darkBgClass: string;
}

export const RESOURCE_TYPE_META: Record<LessonResourceType, ResourceTypeMeta> = {
  pdf: {
    label: "PDF Document",
    shortLabel: "PDF",
    Icon: FileText,
    lightBadgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    darkColorClass: "text-rose-300",
    darkBgClass: "border-rose-500/25 bg-rose-500/12",
  },
  slides: {
    label: "Slide Deck",
    shortLabel: "Slides",
    Icon: Presentation,
    lightBadgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    darkColorClass: "text-amber-300",
    darkBgClass: "border-amber-500/25 bg-amber-500/12",
  },
  document: {
    label: "Document / Worksheet",
    shortLabel: "Doc",
    Icon: BookOpen,
    lightBadgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    darkColorClass: "text-emerald-300",
    darkBgClass: "border-emerald-500/25 bg-emerald-500/12",
  },
  video: {
    label: "Video Walkthrough",
    shortLabel: "Video",
    Icon: Video,
    lightBadgeClass: "bg-orange-50 text-orange-700 border-orange-200",
    darkColorClass: "text-orange-300",
    darkBgClass: "border-orange-500/25 bg-orange-500/12",
  },
  link: {
    label: "External Link",
    shortLabel: "Link",
    Icon: Link2,
    lightBadgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    darkColorClass: "text-sky-300",
    darkBgClass: "border-[#3399cc]/30 bg-[#3399cc]/15",
  },
};
