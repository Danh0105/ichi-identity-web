import { apiClient } from "./client";
import { env } from "@/config/env";
import { studentMockHandlers } from "@/mocks/handlers/students";
import type { PaginatedData } from "@/types/api";
import type { Student, StudentFilters, StudentFormValues, StudentHistoryEntry } from "@/types/student";
import type { StoredCredentials } from "@/types/credentials";

export const studentService = {
  list(filters: StudentFilters): Promise<PaginatedData<Student>> {
    if (env.useMockApi) return studentMockHandlers.list(filters);
    return apiClient.getPaginated<Student>("/students", {
      query: { ...filters },
    });
  },

  get(id: string): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.get(id);
    return apiClient.get<Student>(`/students/${id}`);
  },

  create(values: StudentFormValues): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.create(values);
    return apiClient.post<Student>("/students", values);
  },

  update(id: string, values: Partial<StudentFormValues>): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.update(id, values);
    return apiClient.patch<Student>(`/students/${id}`, values);
  },

  resetPassword(id: string): Promise<{ temporaryPassword: string }> {
    if (env.useMockApi) return studentMockHandlers.resetPassword(id);
    return apiClient.post<{ temporaryPassword: string }>(`/students/${id}/reset-password`);
  },

  /**
   * Roles: ICHI_ADMIN, SCHOOL_ADMIN. Only valid while status is FAILED.
   * `email` overrides the value used for this attempt — the most common
   * failure cause is a duplicate email, which PATCH can't fix on an
   * unprovisioned student. Send an empty string to clear it.
   */
  retryProvisioning(id: string, payload: { email?: string } = {}): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.retryProvisioning(id, payload);
    return apiClient.post<Student>(`/students/${id}/retry`, payload);
  },

  /**
   * Roles: ICHI_ADMIN, SCHOOL_ADMIN. Permanent, hard delete — no undo.
   * Cascades: deletes the Google Workspace account, then the Keycloak
   * account, then the ICHI record. If deleting either external account
   * fails, nothing is removed server-side and this rejects.
   */
  remove(id: string): Promise<void> {
    if (env.useMockApi) return studentMockHandlers.remove(id);
    return apiClient.delete<void>(`/students/${id}`);
  },

  lock(id: string): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.setLocked(id, true);
    return apiClient.post<Student>(`/students/${id}/lock`);
  },

  unlock(id: string): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.setLocked(id, false);
    return apiClient.post<Student>(`/students/${id}/unlock`);
  },

  changeClass(id: string, classId: string): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.changeClass(id, classId);
    return apiClient.post<Student>(`/students/${id}/change-class`, { classId });
  },

  changeSchool(id: string, schoolId: string, classId: string): Promise<Student> {
    if (env.useMockApi) return studentMockHandlers.changeSchool(id, schoolId, classId);
    return apiClient.post<Student>(`/students/${id}/change-school`, { schoolId, classId });
  },

  history(id: string): Promise<StudentHistoryEntry[]> {
    if (env.useMockApi) return studentMockHandlers.history(id);
    return apiClient.get<StudentHistoryEntry[]>(`/students/${id}/history`);
  },

  /** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Last-issued temporary passwords, decrypted — never returns the student's real current password if they've since changed it. */
  getCredentials(id: string): Promise<StoredCredentials> {
    if (env.useMockApi) return studentMockHandlers.getCredentials(id);
    return apiClient.get<StoredCredentials>(`/students/${id}/credentials`);
  },
};
