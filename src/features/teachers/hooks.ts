"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teacherService, type TeacherFilters } from "@/services/api/teacher.service";
import type { TeacherFormValues } from "@/types/teacher";

const teacherKeys = {
  all: ["teachers"] as const,
  list: (filters: TeacherFilters) => [...teacherKeys.all, "list", filters] as const,
  detail: (id: string) => [...teacherKeys.all, "detail", id] as const,
};

export function useTeachers(filters: TeacherFilters) {
  return useQuery({
    queryKey: teacherKeys.list(filters),
    queryFn: () => teacherService.list(filters),
    placeholderData: (previous) => previous,
  });
}

export function useTeacher(id: string) {
  return useQuery({
    queryKey: teacherKeys.detail(id),
    queryFn: () => teacherService.get(id),
    enabled: !!id,
  });
}

export function useCreateTeacher() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: TeacherFormValues) => teacherService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teacherKeys.all }),
  });
}

export function useUpdateTeacher(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Partial<TeacherFormValues>) => teacherService.update(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teacherKeys.all }),
  });
}

export function useSetTeacherLocked(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (locked: boolean) => (locked ? teacherService.lock(id) : teacherService.unlock(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: teacherKeys.all }),
  });
}
