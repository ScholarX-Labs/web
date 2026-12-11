"use client";

import { FolderOpen, ListChecks } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LessonTaskEditor } from "@/components/admin/tasks/lesson-task-editor";
import { LessonResourceEditor } from "./lesson-resource-editor";

export type LessonContentTab = "tasks" | "resources";

interface LessonContentTabsProps {
  courseId: string;
  lessonId: string;
  initialTab?: LessonContentTab;
}

export function LessonContentTabs({
  courseId,
  lessonId,
  initialTab = "tasks",
}: LessonContentTabsProps) {
  const [activeTab, setActiveTab] = useState<LessonContentTab>(initialTab);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as LessonContentTab)}
      className="space-y-6"
    >
      <TabsList className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/80">
        <TabsTrigger
          value="tasks"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
        >
          <ListChecks className="size-4" aria-hidden="true" />
          <span>Tasks</span>
        </TabsTrigger>
        <TabsTrigger
          value="resources"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm"
        >
          <FolderOpen className="size-4" aria-hidden="true" />
          <span>Resources</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="tasks" className="mt-0">
        <LessonTaskEditor courseId={courseId} lessonId={lessonId} />
      </TabsContent>

      <TabsContent value="resources" className="mt-0">
        <LessonResourceEditor courseId={courseId} lessonId={lessonId} />
      </TabsContent>
    </Tabs>
  );
}
