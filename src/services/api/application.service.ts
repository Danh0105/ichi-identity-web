import { apiClient } from "./client";
import { env } from "@/config/env";
import { applicationMockHandlers } from "@/mocks/handlers/applications";
import type {
  Application,
  ApplicationAssignment,
  ApplicationFormValues,
  ApplicationLaunchResult,
  CreateApplicationAssignmentInput,
} from "@/types/application";

export const applicationService = {
  /** Admin catalog view — requires ICHI_ADMIN/SCHOOL_ADMIN. */
  list(): Promise<Application[]> {
    if (env.useMockApi) return applicationMockHandlers.list();
    return apiClient.get<Application[]>("/applications");
  },
  /** Apps assigned to the current user — any authenticated role, use this for student-facing pages. */
  listMine(): Promise<Application[]> {
    if (env.useMockApi) return applicationMockHandlers.listMine();
    return apiClient.get<Application[]>("/applications/me");
  },
  create(values: ApplicationFormValues): Promise<Application> {
    if (env.useMockApi) return applicationMockHandlers.create(values);
    return apiClient.post<Application>("/applications", values);
  },
  update(id: string, values: Partial<ApplicationFormValues>): Promise<Application> {
    if (env.useMockApi) return applicationMockHandlers.update(id, values);
    return apiClient.patch<Application>(`/applications/${id}`, values);
  },
  listAssignments(applicationId: string): Promise<ApplicationAssignment[]> {
    if (env.useMockApi) return applicationMockHandlers.listAssignments(applicationId);
    return apiClient.get<ApplicationAssignment[]>(`/applications/${applicationId}/assignments`);
  },
  createAssignment(
    applicationId: string,
    values: CreateApplicationAssignmentInput,
  ): Promise<ApplicationAssignment> {
    if (env.useMockApi) return applicationMockHandlers.createAssignment(applicationId, values);
    return apiClient.post<ApplicationAssignment>(`/applications/${applicationId}/assignments`, values);
  },
  deleteAssignment(applicationId: string, assignmentId: string): Promise<void> {
    if (env.useMockApi) return applicationMockHandlers.deleteAssignment(applicationId, assignmentId);
    return apiClient.delete<void>(`/applications/${applicationId}/assignments/${assignmentId}`);
  },
  launch(id: string): Promise<ApplicationLaunchResult> {
    if (env.useMockApi) return applicationMockHandlers.launch(id);
    return apiClient.post<ApplicationLaunchResult>(`/applications/${id}/launch`);
  },
};
