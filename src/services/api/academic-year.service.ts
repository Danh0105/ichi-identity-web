import { apiClient } from "./client";
import { env } from "@/config/env";
import { academicYearMockHandlers } from "@/mocks/handlers/academic-years";
import type { AcademicYear } from "@/types/academic-year";

export const academicYearService = {
  list(): Promise<AcademicYear[]> {
    if (env.useMockApi) return academicYearMockHandlers.list();
    return apiClient.get<AcademicYear[]>("/academic-years");
  },
};
