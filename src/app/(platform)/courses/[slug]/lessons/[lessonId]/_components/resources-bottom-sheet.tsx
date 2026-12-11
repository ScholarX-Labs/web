"use client";

import { ExternalLink, FolderOpen, X } from "lucide-react";
import { Drawer as VaulDrawer } from "vaul";
import { RESOURCE_TYPE_META } from "@/components/courses/resource-type-meta";
import { DrawerPortal } from "@/components/ui/drawer-sheet";
import type { LearnerLessonResourceViewModel } from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";
import { trackClientEvent } from "@/lib/executive/analytics/client";
import { ANALYTICS_EVENTS } from "@/lib/executive/analytics/constants";
import { cn } from "@/lib/utils";
import { useUILayoutStore } from "@/store/ui-layout-store";

interface ResourcesBottomSheetProps {
  resources: LearnerLessonResourceViewModel[];
  courseId: string;
  lessonId: string;
}

/**
 * ResourcesBottomSheet — Vaul-based bottom sheet for external lesson resources.
 */
export function ResourcesBottomSheet({
  resources,
  courseId,
  lessonId,
}: ResourcesBottomSheetProps) {
  const { isResourcesSheetOpen, setResourcesSheetOpen } = useUILayoutStore();

  const emitClickAnalytics = (resource: LearnerLessonResourceViewModel) => {
    void trackClientEvent({
      event: ANALYTICS_EVENTS.LESSON_RESOURCE_CLICK,
      properties: {
        courseId,
        lessonId,
        resourceId: resource.id,
        resourceType: resource.type,
        destinationHost: resource.destinationHost,
      },
    });
  };

  return (
    <VaulDrawer.Root
      open={isResourcesSheetOpen}
      onOpenChange={setResourcesSheetOpen}
    >
      <DrawerPortal>
        <VaulDrawer.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm" />
        <VaulDrawer.Content className="fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto max-h-[80%] flex-col rounded-t-[2rem] border border-white/12 bg-[#0B1222]/96 shadow-[0_-8px_40px_rgba(0,0,0,0.45)] backdrop-blur-3xl">
          {/* Drag Handle */}
          <div className="mx-auto mt-4 h-1.5 w-12 shrink-0 rounded-full bg-white/20" />

          {/* Sheet Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15">
                <FolderOpen
                  className="size-4 text-sky-300"
                  aria-hidden="true"
                />
              </div>
              <div className="text-start">
                <VaulDrawer.Title className="text-sm font-bold text-white">
                  Resources
                </VaulDrawer.Title>
                <VaulDrawer.Description className="text-xs text-slate-400 tabular-nums">
                  {resources.length} {resources.length === 1 ? "link" : "links"}
                </VaulDrawer.Description>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close resources"
              onClick={() => setResourcesSheetOpen(false)}
              className="sx-btn flex size-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-slate-300 transition-colors hover:bg-white/[0.14] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Resource List */}
          <div className="custom-scrollbar flex flex-1 flex-col gap-2.5 overflow-y-auto px-6 py-4 pb-8">
            {resources.map((resource) => {
              const meta = RESOURCE_TYPE_META[resource.type];
              const Icon = meta.Icon;

              return (
                <a
                  key={resource.id}
                  href={resource.openHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => emitClickAnalytics(resource)}
                  onAuxClick={(event) => {
                    if (event.button === 1) {
                      emitClickAnalytics(resource);
                    }
                  }}
                  className="sx-card-lift group flex cursor-pointer items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-150 hover:border-white/20 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3399cc]"
                >
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                      meta.darkBgClass,
                      meta.darkColorClass,
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1 text-start">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-100 group-hover:text-white">
                        {resource.title}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                          meta.darkBgClass,
                          meta.darkColorClass,
                        )}
                      >
                        {meta.shortLabel}
                      </span>
                    </div>
                    {resource.description && (
                      <span className="line-clamp-2 text-xs text-slate-400">
                        {resource.description}
                      </span>
                    )}
                    <span className="text-[11px] font-medium text-slate-400">
                      {resource.destinationHost}
                    </span>
                  </div>

                  <div
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg border opacity-80 transition-opacity group-hover:opacity-100",
                      meta.darkBgClass,
                      meta.darkColorClass,
                    )}
                  >
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </div>
                </a>
              );
            })}
          </div>
        </VaulDrawer.Content>
      </DrawerPortal>
    </VaulDrawer.Root>
  );
}
