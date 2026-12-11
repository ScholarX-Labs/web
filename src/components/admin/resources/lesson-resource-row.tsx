"use client";

import {
  Archive,
  ArchiveRestore,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  GripVertical,
  MousePointerClick,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-panel";
import { RESOURCE_TYPE_META } from "@/components/courses/resource-type-meta";
import type { AdminLessonResourceDto } from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";
import { cn } from "@/lib/utils";

interface LessonResourceRowProps {
  resource: AdminLessonResourceDto;
  isArchived?: boolean;
  index?: number;
  totalActive?: number;
  isMutating?: boolean;
  onEdit: (resource: AdminLessonResourceDto) => void;
  onArchive?: (resource: AdminLessonResourceDto) => void;
  onRestore?: (resource: AdminLessonResourceDto) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function LessonResourceRow({
  resource,
  isArchived = false,
  index = 0,
  totalActive = 0,
  isMutating = false,
  onEdit,
  onArchive,
  onRestore,
  onMoveUp,
  onMoveDown,
}: LessonResourceRowProps) {
  const meta = RESOURCE_TYPE_META[resource.type];
  const Icon = meta.Icon;

  return (
    <GlassCard
      className={cn(
        "relative group p-0 overflow-hidden border transition-all duration-200",
        isArchived
          ? "border-slate-200/70 bg-slate-50/70 opacity-90"
          : "border-slate-200/80 bg-white hover:shadow-md hover:border-slate-300/80",
      )}
    >
      <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-3.5">
        <div className="flex items-start sm:items-center gap-3 flex-1 min-w-0">
          {!isArchived && (
            <div
              className="cursor-grab active:cursor-grabbing text-slate-300 group-hover:text-blue-500 transition-colors p-1 -ms-1 shrink-0 mt-0.5 sm:mt-0"
              aria-hidden="true"
            >
              <GripVertical className="size-4.5" />
            </div>
          )}

          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-xl border",
              meta.lightBadgeClass,
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </div>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-900 truncate">
                {resource.title}
              </span>
              <span
                className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border",
                  meta.lightBadgeClass,
                )}
              >
                {meta.shortLabel}
              </span>
              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-md truncate max-w-[200px]">
                {resource.destinationHost}
              </span>
            </div>
            {resource.description && (
              <p className="text-xs text-slate-500 line-clamp-1">
                {resource.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
          <div
            title="Total outbound learner clicks"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums"
          >
            <MousePointerClick className="size-3.5 text-blue-600" aria-hidden="true" />
            <span>{resource.clickCount}</span>
            <span className="text-slate-400 font-normal">
              {resource.clickCount === 1 ? "click" : "clicks"}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              asChild
              className="h-8 px-2.5 text-xs font-medium text-slate-700"
            >
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                title="Verify destination link (does not increment learner clicks)"
              >
                <ExternalLink className="size-3.5 mr-1" aria-hidden="true" />
                Test Link
              </a>
            </Button>

            {!isArchived && onMoveUp && onMoveDown && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isMutating || index === 0}
                  onClick={onMoveUp}
                  aria-label={`Move ${resource.title} up`}
                  className="size-8 text-slate-400 hover:text-slate-800"
                >
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isMutating || index >= totalActive - 1}
                  onClick={onMoveDown}
                  aria-label={`Move ${resource.title} down`}
                  className="size-8 text-slate-400 hover:text-slate-800"
                >
                  <ArrowDown className="size-3.5" />
                </Button>
              </>
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={isMutating}
              onClick={() => onEdit(resource)}
              aria-label={`Edit ${resource.title}`}
              className="size-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
            >
              <Pencil className="size-3.5" />
            </Button>

            {isArchived && onRestore ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMutating}
                onClick={() => onRestore(resource)}
                className="h-8 px-2.5 text-xs font-semibold text-emerald-700 border-emerald-200 hover:bg-emerald-50"
              >
                <ArchiveRestore className="size-3.5 mr-1" aria-hidden="true" />
                Restore
              </Button>
            ) : (
              onArchive && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isMutating}
                  onClick={() => onArchive(resource)}
                  aria-label={`Archive ${resource.title}`}
                  className="size-8 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Archive className="size-3.5" />
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
