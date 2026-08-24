import { apiClient } from "./client";
import { env } from "@/config/env";
import { googleWorkspaceMockHandlers } from "@/mocks/handlers/google-workspace";
import type {
  ExternalIdentity,
  GoogleWorkspaceIntegrationStatus,
  GoogleWorkspaceStats,
  OrgUnitStatus,
} from "@/types/google-workspace";

export const googleWorkspaceService = {
  /** Roles: ICHI_ADMIN, SCHOOL_ADMIN, TEACHER (view only). */
  listExternalIdentities(studentId: string): Promise<ExternalIdentity[]> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.listExternalIdentities(studentId);
    return apiClient.get<ExternalIdentity[]>(`/students/${studentId}/external-identities`);
  },
  /** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Only valid when the identity's status is FAILED. */
  retryGoogleWorkspace(studentId: string): Promise<void> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.retryGoogleWorkspace(studentId);
    return apiClient.post<void>(`/students/${studentId}/google-workspace/retry`);
  },
  /** Roles: ICHI_ADMIN, SCHOOL_ADMIN. Pulls the latest status from Google. */
  syncGoogleWorkspace(studentId: string): Promise<ExternalIdentity> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.syncGoogleWorkspace(studentId);
    return apiClient.post<ExternalIdentity>(`/students/${studentId}/google-workspace/sync`);
  },
  /**
   * Roles: ICHI_ADMIN, SCHOOL_ADMIN. Issues a new Google Workspace temporary
   * password (change-at-next-login). Returned once — never persisted or
   * retrievable afterward, same rule as the Keycloak reset-password flow.
   */
  resetPassword(studentId: string): Promise<{ temporaryPassword: string }> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.resetPassword(studentId);
    return apiClient.post<{ temporaryPassword: string }>(`/students/${studentId}/google-workspace/reset-password`);
  },
  /** Roles: ICHI_ADMIN only. */
  getStatus(): Promise<GoogleWorkspaceIntegrationStatus> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.getStatus();
    return apiClient.get<GoogleWorkspaceIntegrationStatus>("/integrations/google-workspace/status");
  },
  /** Roles: ICHI_ADMIN (system-wide), SCHOOL_ADMIN (own school only, enforced by backend). */
  getStats(): Promise<GoogleWorkspaceStats> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.getStats();
    return apiClient.get<GoogleWorkspaceStats>("/integrations/google-workspace/stats");
  },
  /**
   * Roles: ICHI_ADMIN, SCHOOL_ADMIN. The OU is auto-created when the school
   * is created (async, best-effort) — this reflects the latest ensure attempt.
   */
  getSchoolOrgUnitStatus(schoolId: string): Promise<OrgUnitStatus> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.getSchoolOrgUnitStatus(schoolId);
    return apiClient.get<OrgUnitStatus>(`/schools/${schoolId}/google-workspace/org-unit`);
  },
  /**
   * Roles: ICHI_ADMIN, SCHOOL_ADMIN, TEACHER (view only). The full
   * School/Grade/Class OU chain is auto-created when the class is created.
   */
  getClassOrgUnitStatus(classId: string): Promise<OrgUnitStatus> {
    if (env.useMockApi) return googleWorkspaceMockHandlers.getClassOrgUnitStatus(classId);
    return apiClient.get<OrgUnitStatus>(`/classes/${classId}/google-workspace/org-unit`);
  },
};
