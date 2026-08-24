"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationService } from "@/services/api/application.service";
import type { ApplicationFormValues, CreateApplicationAssignmentInput } from "@/types/application";

const applicationKeys = {
  all: ["applications"] as const,
  mine: ["applications", "mine"] as const,
  assignments: (applicationId: string) => ["applications", applicationId, "assignments"] as const,
};

/** Admin catalog view — requires ICHI_ADMIN/SCHOOL_ADMIN. Use useMyApplications for student-facing pages. */
export function useApplications() {
  return useQuery({ queryKey: applicationKeys.all, queryFn: applicationService.list });
}

/** Apps assigned to the current user — safe for any authenticated role. */
export function useMyApplications() {
  return useQuery({ queryKey: applicationKeys.mine, queryFn: applicationService.listMine });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ApplicationFormValues) => applicationService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}

export function useUpdateApplication(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Partial<ApplicationFormValues>) => applicationService.update(id, values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
  });
}

export function useApplicationAssignments(applicationId: string, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: applicationKeys.assignments(applicationId),
    queryFn: () => applicationService.listAssignments(applicationId),
    enabled: !!applicationId && (options.enabled ?? true),
  });
}

function useInvalidateApplicationAssignments(applicationId: string) {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: applicationKeys.assignments(applicationId) }),
      queryClient.invalidateQueries({ queryKey: applicationKeys.all }),
      queryClient.invalidateQueries({ queryKey: applicationKeys.mine }),
    ]);
}

export function useCreateApplicationAssignment(applicationId: string) {
  const invalidate = useInvalidateApplicationAssignments(applicationId);
  return useMutation({
    mutationFn: (values: CreateApplicationAssignmentInput) =>
      applicationService.createAssignment(applicationId, values),
    onSuccess: invalidate,
  });
}

export function useDeleteApplicationAssignment(applicationId: string) {
  const invalidate = useInvalidateApplicationAssignments(applicationId);
  return useMutation({
    mutationFn: (assignmentId: string) => applicationService.deleteAssignment(applicationId, assignmentId),
    onSuccess: invalidate,
  });
}

/** Launches an app per backend instructions - never builds the redirect URL itself. */
export function useLaunchApplication() {
  return useMutation({
    mutationFn: (id: string) => applicationService.launch(id),
  });
}
