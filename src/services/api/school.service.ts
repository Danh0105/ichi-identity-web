import { apiClient } from "./client";
import { env } from "@/config/env";
import { schoolMockHandlers } from "@/mocks/handlers/schools";
import type { School, SchoolFormValues, SchoolUpdateValues } from "@/types/school";

export const schoolService = {
  list(): Promise<School[]> {
    if (env.useMockApi) return schoolMockHandlers.list();
    return apiClient.get<School[]>("/schools");
  },
  get(id: string): Promise<School> {
    if (env.useMockApi) return schoolMockHandlers.get(id);
    return apiClient.get<School>(`/schools/${id}`);
  },
  create(values: SchoolFormValues): Promise<School> {
    if (env.useMockApi) return schoolMockHandlers.create(values);
    return apiClient.post<School>("/schools", values);
  },
  update(id: string, values: Partial<SchoolUpdateValues>): Promise<School> {
    if (env.useMockApi) return schoolMockHandlers.update(id, values);
    return apiClient.patch<School>(`/schools/${id}`, values);
  },
};
