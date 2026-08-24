"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { classService, type ClassFilters } from "@/services/api/class.service";
import { googleWorkspaceService } from "@/services/api/google-workspace.service";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { ClassFormValues } from "@/types/class";

const classKeys = {
  all: ["classes"] as const,
  list: (filters: ClassFilters) => [...classKeys.all, "list", filters] as const,
  detail: (id: string) => [...classKeys.all, "detail", id] as const,
  orgUnit: (id: string) => [...classKeys.all, "org-unit", id] as const,
};

export function useClasses(filters: ClassFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: classKeys.list(filters),
    queryFn: () => classService.list(filters),
    enabled: options.enabled ?? true,
  });
}

export function useClass(id: string) {
  return useQuery({
    queryKey: classKeys.detail(id),
    queryFn: () => classService.get(id),
    enabled: !!id,
  });
}

export function useClassOrgUnitStatus(id: string) {
  return useQuery({
    queryKey: classKeys.orgUnit(id),
    queryFn: () => googleWorkspaceService.getClassOrgUnitStatus(id),
    enabled: !!id,
  });
}

/**
 * Classes visible on the teacher portal: the classes assigned to the
 * current user if any, otherwise every class in their first school
 * (covers SCHOOL_ADMIN/ICHI_ADMIN previewing the teacher area).
 */
export function useMyClasses() {
  const { user } = useCurrentUser();
  const schoolId = user?.schools[0]?.id;
  const query = useClasses(schoolId ? { schoolId } : {});
  const assignedIds = new Set((user?.classes ?? []).map((c) => c.id));

  const data = assignedIds.size > 0 ? (query.data ?? []).filter((c) => assignedIds.has(c.id)) : query.data;

  return { ...query, data };
}

export function useCreateClass() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ClassFormValues) => classService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classKeys.all }),
  });
}

export function useUpdateClass(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Partial<ClassFormValues>) => classService.update(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: classKeys.all }),
  });
}
