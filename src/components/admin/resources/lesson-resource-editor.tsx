"use client";

import { useEffect, useRef, useState } from "react";
import { Reorder } from "framer-motion";
import {
  Archive,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  Info,
  Loader2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  useAdminLessonResources,
  useArchiveLessonResource,
  useCreateLessonResource,
  useReorderLessonResources,
  useRestoreLessonResource,
  useUpdateLessonResource,
} from "@/hooks/admin/use-admin-lesson-resources";
import type {
  AdminLessonResourceDto,
  CreateLessonResourceInput,
} from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";
import { LessonResourceFormDialog } from "./lesson-resource-form-dialog";
import { LessonResourceRow } from "./lesson-resource-row";

interface LessonResourceEditorProps {
  courseId: string;
  lessonId: string;
}

export function LessonResourceEditor({
  courseId,
  lessonId,
}: LessonResourceEditorProps) {
  const { active, archived, isLoading, isError, error, refetch } =
    useAdminLessonResources(courseId, lessonId);

  const createMutation = useCreateLessonResource(courseId, lessonId);
  const updateMutation = useUpdateLessonResource(courseId, lessonId);
  const archiveMutation = useArchiveLessonResource(courseId, lessonId);
  const restoreMutation = useRestoreLessonResource(courseId, lessonId);
  const reorderMutation = useReorderLessonResources(courseId, lessonId);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingResource, setEditingResource] =
    useState<AdminLessonResourceDto | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [localActive, setLocalActive] = useState<AdminLessonResourceDto[]>(active);

  useEffect(() => {
    setLocalActive(active);
  }, [active]);

  const isReorderingRef = useRef(false);
  const queuedOrderRef = useRef<string[] | null>(null);

  const flushReorder = async (orderedIds: string[]) => {
    if (isReorderingRef.current) {
      queuedOrderRef.current = orderedIds;
      return;
    }

    isReorderingRef.current = true;
    try {
      await reorderMutation.mutateAsync(orderedIds);
    } catch {
      toast.error("Failed to save resource order");
      setLocalActive(active);
    } finally {
      isReorderingRef.current = false;
      if (queuedOrderRef.current) {
        const nextIds = queuedOrderRef.current;
        queuedOrderRef.current = null;
        void flushReorder(nextIds);
      }
    }
  };

  const handleDragReorder = (nextOrder: AdminLessonResourceDto[]) => {
    setLocalActive(nextOrder);
    void flushReorder(nextOrder.map((item) => item.id));
  };

  const handleStepReorder = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= localActive.length) return;

    const next = [...localActive];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setLocalActive(next);
    void flushReorder(next.map((item) => item.id));
  };

  const handleOpenCreate = () => {
    setEditingResource(null);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (resource: AdminLessonResourceDto) => {
    setEditingResource(resource);
    setIsDialogOpen(true);
  };

  const handleSave = async (payload: CreateLessonResourceInput) => {
    try {
      if (editingResource) {
        await updateMutation.mutateAsync({
          resourceId: editingResource.id,
          payload,
        });
        toast.success("Resource updated");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Resource added");
      }
      setIsDialogOpen(false);
      setEditingResource(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save resource");
    }
  };

  const handleArchive = async (resource: AdminLessonResourceDto) => {
    try {
      await archiveMutation.mutateAsync(resource.id);
      toast.success(`Archived "${resource.title}" (click history preserved)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to archive resource");
    }
  };

  const handleRestore = async (resource: AdminLessonResourceDto) => {
    try {
      await restoreMutation.mutateAsync(resource.id);
      toast.success(`Restored "${resource.title}"`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to restore resource");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="size-7 animate-spin text-slate-400" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="border border-red-200 bg-red-50/50 rounded-2xl p-6 text-center space-y-4">
        <div className="space-y-1">
          <p className="text-red-800 font-semibold">Failed to load lesson resources</p>
          {error instanceof Error && (
            <p className="text-sm text-red-600">{error.message}</p>
          )}
        </div>
        <Button
          onClick={() => refetch()}
          variant="outline"
          className="border-red-200 text-red-800 hover:bg-red-50"
        >
          Retry
        </Button>
      </div>
    );
  }

  const isMutating =
    createMutation.isPending ||
    updateMutation.isPending ||
    archiveMutation.isPending ||
    restoreMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Lesson Resources
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Attach external reference links (Google Drive files, slide decks, PDFs, or guides) for enrolled learners.
          </p>
        </div>

        <Button
          type="button"
          onClick={handleOpenCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white shrink-0"
        >
          <Plus className="size-4 mr-1.5" />
          Add Resource
        </Button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
        <Info className="size-4 shrink-0 text-sky-600 mt-0.5" aria-hidden="true" />
        <p>
          <strong>Resources vs Tasks:</strong> Lesson Resources are optional reference links displayed inside the lesson&apos;s{" "}
          <em>Resources</em> drawer and measured by outbound clicks (no points or submissions). Graded links with points belong in the{" "}
          <strong>Tasks</strong> tab. Lessons with zero active resources automatically hide the <em>Resources</em> tab from learners.
        </p>
      </div>

      {localActive.length === 0 ? (
        <div className="text-center p-12 border-2 border-dashed border-slate-200 rounded-2xl text-slate-500 bg-slate-50/50">
          <div className="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
            <div className="p-3 bg-white rounded-full shadow-sm border border-slate-100">
              <FolderOpen className="size-6 text-slate-400" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              No active resources for this lesson
            </p>
            <p className="text-xs text-slate-500">
              The Resources tab is hidden from learners until at least one active resource is added.
            </p>
            <Button
              type="button"
              onClick={handleOpenCreate}
              variant="outline"
              className="mt-2"
            >
              <Plus className="size-4 mr-1.5" />
              Add First Resource
            </Button>
          </div>
        </div>
      ) : (
        <Reorder.Group
          axis="y"
          values={localActive}
          onReorder={handleDragReorder}
          className="space-y-3"
        >
          {localActive.map((resource, index) => (
            <Reorder.Item key={resource.id} value={resource}>
              <LessonResourceRow
                resource={resource}
                index={index}
                totalActive={localActive.length}
                isMutating={isMutating}
                onEdit={handleOpenEdit}
                onArchive={handleArchive}
                onMoveUp={() => handleStepReorder(index, -1)}
                onMoveDown={() => handleStepReorder(index, 1)}
              />
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}

      {archived.length > 0 && (
        <div className="pt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => setShowArchived((prev) => !prev)}
            aria-expanded={showArchived}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-800 py-2"
          >
            {showArchived ? (
              <ChevronDown className="size-4" aria-hidden="true" />
            ) : (
              <ChevronRight className="size-4" aria-hidden="true" />
            )}
            <Archive className="size-3.5" aria-hidden="true" />
            <span>Archived Resources ({archived.length})</span>
          </button>

          {showArchived && (
            <div className="mt-3 space-y-2.5">
              {archived.map((resource) => (
                <LessonResourceRow
                  key={resource.id}
                  resource={resource}
                  isArchived
                  isMutating={isMutating}
                  onEdit={handleOpenEdit}
                  onRestore={handleRestore}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <LessonResourceFormDialog
        open={isDialogOpen}
        onOpenChange={(nextOpen) => {
          setIsDialogOpen(nextOpen);
          if (!nextOpen) setEditingResource(null);
        }}
        editingResource={editingResource}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmit={handleSave}
      />
    </div>
  );
}
