import { apiClient } from "./client";
import { env } from "@/config/env";
import { classMockHandlers } from "@/mocks/handlers/classes";
import type { SchoolClass, ClassFormValues } from "@/types/class";

export interface ClassFilters {
  schoolId?: string;
  academicYearId?: string;
  grade?: string;
}

export const classService = {
  list(filters: ClassFilters = {}): Promise<SchoolClass[]> {
    if (env.useMockApi) return classMockHandlers.list(filters);
    return apiClient.get<SchoolClass[]>("/classes", { query: { ...filters } });
  },
  get(id: string): Promise<SchoolClass> {
    if (env.useMockApi) return classMockHandlers.get(id);
    return apiClient.get<SchoolClass>(`/classes/${id}`);
  },
  create(values: ClassFormValues): Promise<SchoolClass> {
    if (env.useMockApi) return classMockHandlers.create(values);
    // Backend's CreateClassDto has no `status` field — new classes always
    // start ACTIVE. Sending it trips ValidationPipe's forbidNonWhitelisted.
    const { status: _status, ...createPayload } = values;
    return apiClient.post<SchoolClass>("/classes", createPayload);
  },
  update(id: string, values: Partial<ClassFormValues>): Promise<SchoolClass> {
    if (env.useMockApi) return classMockHandlers.update(id, values);
    // Backend's UpdateClassDto omits schoolId/academicYearId — a class can't
    // change school or academic year after creation. Sending them trips
    // ValidationPipe's forbidNonWhitelisted.
    const { schoolId: _schoolId, academicYearId: _academicYearId, ...updatePayload } = values;
    return apiClient.patch<SchoolClass>(`/classes/${id}`, updatePayload);
  },
};
