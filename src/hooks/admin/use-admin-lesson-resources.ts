"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/config/query-keys";
import type {
  AdminLessonResourceDto,
  AdminLessonResourceListResult,
  CreateLessonResourceInput,
  UpdateLessonResourceInput,
} from "@/domain/courses/lesson-resources/contracts/lesson-resource.types";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === "string" ? data.error : "Request failed";
    throw new Error(message);
  }

  return data as T;
}

export function useAdminLessonResources(courseId: string, lessonId: string) {
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  const query = useQuery<AdminLessonResourceListResult>({
    queryKey: resourcesKey,
    queryFn: () => requestJson<AdminLessonResourceListResult>(baseUrl),
    enabled: Boolean(courseId && lessonId),
  });

  return {
    active: query.data?.active ?? [],
    archived: query.data?.archived ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useCreateLessonResource(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  return useMutation({
    mutationFn: (payload: CreateLessonResourceInput) =>
      requestJson<AdminLessonResourceDto>(baseUrl, {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKey });
    },
  });
}

export function useUpdateLessonResource(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  return useMutation({
    mutationFn: ({
      resourceId,
      payload,
    }: {
      resourceId: string;
      payload: UpdateLessonResourceInput;
    }) =>
      requestJson<AdminLessonResourceDto>(`${baseUrl}/${resourceId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKey });
    },
  });
}

export function useArchiveLessonResource(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  return useMutation({
    mutationFn: (resourceId: string) =>
      requestJson<AdminLessonResourceDto>(`${baseUrl}/${resourceId}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKey });
    },
  });
}

export function useRestoreLessonResource(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  return useMutation({
    mutationFn: (resourceId: string) =>
      requestJson<AdminLessonResourceDto>(`${baseUrl}/${resourceId}/restore`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKey });
    },
  });
}

export function useReorderLessonResources(courseId: string, lessonId: string) {
  const queryClient = useQueryClient();
  const baseUrl = `/api/admin/courses/${courseId}/lessons/${lessonId}/resources/reorder`;
  const resourcesKey = queryKeys.admin.lessons.resources(courseId, lessonId);

  return useMutation({
    mutationFn: (orderedIds: string[]) =>
      requestJson<{ success: boolean }>(baseUrl, {
        method: "PATCH",
        body: JSON.stringify({ orderedIds }),
      }),
    onMutate: async (orderedIds) => {
      await queryClient.cancelQueries({ queryKey: resourcesKey });
      const previous =
        queryClient.getQueryData<AdminLessonResourceListResult>(resourcesKey);

      if (previous) {
        const orderIndex = new Map(orderedIds.map((id, idx) => [id, idx]));
        const nextActive = [...previous.active].sort(
          (a, b) =>
            (orderIndex.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
            (orderIndex.get(b.id) ?? Number.MAX_SAFE_INTEGER),
        );
        queryClient.setQueryData<AdminLessonResourceListResult>(resourcesKey, {
          ...previous,
          active: nextActive,
        });
      }

      return { previous };
    },
    onError: (_err, _orderedIds, context) => {
      if (context?.previous) {
        queryClient.setQueryData(resourcesKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: resourcesKey });
    },
  });
}
