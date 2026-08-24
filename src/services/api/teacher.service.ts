import { apiClient } from "./client";
import { env } from "@/config/env";
import { teacherMockHandlers } from "@/mocks/handlers/teachers";
import type { Teacher, TeacherFormValues } from "@/types/teacher";
import type { PaginatedData, PaginationParams } from "@/types/api";

export interface TeacherFilters extends PaginationParams {
  search?: string;
  schoolId?: string;
}

export const teacherService = {
  list(filters: TeacherFilters): Promise<PaginatedData<Teacher>> {
    if (env.useMockApi) return teacherMockHandlers.list(filters);
    return apiClient.getPaginated<Teacher>("/teachers", { query: { ...filters } });
  },
  get(id: string): Promise<Teacher> {
    if (env.useMockApi) return teacherMockHandlers.get(id);
    return apiClient.get<Teacher>(`/teachers/${id}`);
  },
  async create(values: TeacherFormValues): Promise<Teacher> {
    if (env.useMockApi) return teacherMockHandlers.create(values);
    // Backend's CreateTeacherDto only sets the initial school — class
    // assignment is a separate action (a teacher can belong to many
    // classes, assigned one at a time via /teachers/:id/assign-class).
    const { classIds, ...createPayload } = values;
    const created = await apiClient.post<Teacher>("/teachers", createPayload);
    for (const classId of classIds) {
      await teacherService.assignClass(created.id, classId);
    }
    return classIds.length > 0 ? teacherService.get(created.id) : created;
  },
  async update(id: string, values: Partial<TeacherFormValues>): Promise<Teacher> {
    if (env.useMockApi) return teacherMockHandlers.update(id, values);
    const { classIds, ...updatePayload } = values;
    const updated = await apiClient.patch<Teacher>(`/teachers/${id}`, updatePayload);
    if (!classIds) return updated;

    const current = new Set(updated.classes.map((c) => c.id));
    const next = new Set(classIds);
    const toAdd = classIds.filter((c) => !current.has(c));
    const toRemove = [...current].filter((c) => !next.has(c));
    for (const classId of toAdd) await teacherService.assignClass(id, classId);
    for (const classId of toRemove) await teacherService.removeClass(id, classId);
    return toAdd.length > 0 || toRemove.length > 0 ? teacherService.get(id) : updated;
  },
  assignClass(id: string, classId: string): Promise<Teacher> {
    return apiClient.post<Teacher>(`/teachers/${id}/assign-class`, { classId });
  },
  removeClass(id: string, classId: string): Promise<Teacher> {
    return apiClient.post<Teacher>(`/teachers/${id}/remove-class`, { classId });
  },
  lock(id: string): Promise<Teacher> {
    if (env.useMockApi) return teacherMockHandlers.setLocked(id, true);
    return apiClient.post<Teacher>(`/teachers/${id}/lock`);
  },
  unlock(id: string): Promise<Teacher> {
    if (env.useMockApi) return teacherMockHandlers.setLocked(id, false);
    return apiClient.post<Teacher>(`/teachers/${id}/unlock`);
  },
};
