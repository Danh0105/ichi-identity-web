"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { studentService } from "@/services/api/student.service";
import { googleWorkspaceService } from "@/services/api/google-workspace.service";
import type { StudentFilters, StudentFormValues } from "@/types/student";

const studentKeys = {
  all: ["students"] as const,
  list: (filters: StudentFilters) => [...studentKeys.all, "list", filters] as const,
  detail: (id: string) => [...studentKeys.all, "detail", id] as const,
  history: (id: string) => [...studentKeys.all, "history", id] as const,
  externalIdentities: (id: string) => [...studentKeys.all, "external-identities", id] as const,
};

export function useStudents(filters: StudentFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: studentKeys.list(filters),
    queryFn: () => studentService.list(filters),
    placeholderData: (previous) => previous,
    enabled: options.enabled ?? true,
  });
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: studentKeys.detail(id),
    queryFn: () => studentService.get(id),
    enabled: !!id,
  });
}

export function useStudentHistory(id: string) {
  return useQuery({
    queryKey: studentKeys.history(id),
    queryFn: () => studentService.history(id),
    enabled: !!id,
  });
}

function useInvalidateStudent(id: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: studentKeys.all });
    queryClient.invalidateQueries({ queryKey: studentKeys.detail(id) });
  };
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: StudentFormValues) => studentService.create(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  });
}

export function useUpdateStudent(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: (values: Partial<StudentFormValues>) => studentService.update(id, values),
    onSuccess: invalidate,
  });
}

export function useResetStudentPassword(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: () => studentService.resetPassword(id),
    onSuccess: invalidate,
  });
}

/**
 * Roles: ICHI_ADMIN, SCHOOL_ADMIN. Permanent, hard delete — no undo. Only
 * invalidates the list query on success; the detail query is left alone
 * since the caller is expected to navigate away immediately (the student no
 * longer exists to refetch).
 */
export function useDeleteStudent(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => studentService.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  });
}

export function useRetryStudentProvisioning(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: (payload: { email?: string } = {}) => studentService.retryProvisioning(id, payload),
    onSuccess: invalidate,
  });
}

export function useSetStudentLocked(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: (locked: boolean) => (locked ? studentService.lock(id) : studentService.unlock(id)),
    onSuccess: invalidate,
  });
}

export function useChangeStudentClass(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: (classId: string) => studentService.changeClass(id, classId),
    onSuccess: invalidate,
  });
}

export function useChangeStudentSchool(id: string) {
  const invalidate = useInvalidateStudent(id);
  return useMutation({
    mutationFn: ({ schoolId, classId }: { schoolId: string; classId: string }) =>
      studentService.changeSchool(id, schoolId, classId),
    onSuccess: invalidate,
  });
}

/** Roles: ICHI_ADMIN, SCHOOL_ADMIN, TEACHER (view only). */
export function useExternalIdentities(studentId: string) {
  return useQuery({
    queryKey: studentKeys.externalIdentities(studentId),
    queryFn: () => googleWorkspaceService.listExternalIdentities(studentId),
    enabled: !!studentId,
  });
}

function useInvalidateExternalIdentities(studentId: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: studentKeys.externalIdentities(studentId) });
}

/** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Only valid while the identity's status is FAILED. */
export function useRetryGoogleWorkspace(studentId: string) {
  const invalidate = useInvalidateExternalIdentities(studentId);
  return useMutation({
    mutationFn: () => googleWorkspaceService.retryGoogleWorkspace(studentId),
    onSuccess: invalidate,
  });
}

/** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Pulls the latest status from Google. */
export function useSyncGoogleWorkspace(studentId: string) {
  const invalidate = useInvalidateExternalIdentities(studentId);
  return useMutation({
    mutationFn: () => googleWorkspaceService.syncGoogleWorkspace(studentId),
    onSuccess: invalidate,
  });
}

/** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Returns the temporary password once — never cached/persisted client-side beyond the modal that shows it. */
export function useResetGoogleWorkspacePassword(studentId: string) {
  const invalidate = useInvalidateExternalIdentities(studentId);
  return useMutation({
    mutationFn: () => googleWorkspaceService.resetPassword(studentId),
    onSuccess: invalidate,
  });
}

/**
 * Roles: ICHI_ADMIN, SCHOOL_ADMIN. Last-issued Keycloak/Google Workspace
 * passwords, decrypted server-side. `enabled: false` so nothing sensitive
 * is fetched until the admin explicitly asks to reveal it (call `refetch`).
 */
export function useStudentCredentials(studentId: string) {
  return useQuery({
    queryKey: [...studentKeys.detail(studentId), "credentials"],
    queryFn: () => studentService.getCredentials(studentId),
    enabled: false,
  });
}
