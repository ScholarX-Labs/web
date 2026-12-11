"use client";

import { useLessonTasks } from "@/components/hooks/use-lesson-tasks";
import { TaskCard } from "./task-card";
import { Loader2, ListChecks } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

interface LessonTasksModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  courseId: string;
  lessonId: string;
}

export function LessonTasksModal({
  isOpen,
  onOpenChange,
  courseId,
  lessonId,
}: LessonTasksModalProps) {
  const { tasks, isLoading, isError } = useLessonTasks(courseId, lessonId);

  const publishedTasks = tasks.filter((t) => t.status === "published");

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="dark flex max-h-[85vh] flex-col overflow-hidden border border-white/12 bg-[#0C1324] p-0 text-slate-100 shadow-2xl sm:max-w-[600px]">
        <DialogHeader className="border-b border-white/10 bg-[#080E1C] px-6 py-5">
          <DialogTitle className="flex items-center gap-2.5 text-xl tracking-tight text-white">
            <div className="flex size-9 items-center justify-center rounded-xl border border-[#3399cc]/30 bg-[#3399cc]/15 text-sky-300">
              <ListChecks className="size-5 stroke-[2.2]" aria-hidden="true" />
            </div>
            <span>Lesson Tasks</span>
          </DialogTitle>
          <DialogDescription className="font-medium text-slate-400">
            Complete the following tasks to reinforce your learning and earn
            points.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="custom-scrollbar max-h-[60vh] flex-1 overflow-y-auto px-6 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2
                className="size-8 animate-spin text-[#3399cc]"
                aria-label="Loading tasks"
              />
            </div>
          ) : isError ? (
            <Alert variant="destructive" className="my-4">
              <AlertDescription>
                Failed to load lesson tasks. Please try again later.
              </AlertDescription>
            </Alert>
          ) : publishedTasks.length === 0 ? (
            <div className="py-12 text-center font-medium text-slate-400">
              No tasks available for this lesson.
            </div>
          ) : (
            <div className="space-y-4 pb-4">
              {publishedTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  courseId={courseId}
                  lessonId={lessonId}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
