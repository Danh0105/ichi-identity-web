"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { schoolService } from "@/services/api/school.service";
import { googleWorkspaceService } from "@/services/api/google-workspace.service";
import type { SchoolFormValues, SchoolUpdateValues } from "@/types/school";

const schoolKeys = {
  all: ["schools"] as const,
  detail: (id: string) => [...schoolKeys.all, "detail", id] as const,
  orgUnit: (id: string) => [...schoolKeys.all, "org-unit", id] as const,
};

export function useSchools(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: schoolKeys.all,
    queryFn: schoolService.list,
    enabled: options.enabled ?? true,
  });
}

export function useSchool(id: string) {
  return useQuery({
    queryKey: schoolKeys.detail(id),
    queryFn: () => schoolService.get(id),
    enabled: !!id,
  });
}

export function useSchoolOrgUnitStatus(id: string) {
  return useQuery({
    queryKey: schoolKeys.orgUnit(id),
    queryFn: () => googleWorkspaceService.getSchoolOrgUnitStatus(id),
    enabled: !!id,
  });
}

export function useCreateSchool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: SchoolFormValues) => schoolService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schoolKeys.all }),
  });
}

export function useUpdateSchool(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Partial<SchoolUpdateValues>) => schoolService.update(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: schoolKeys.all }),
  });
}
