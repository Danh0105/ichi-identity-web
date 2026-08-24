import { mockAcademicYears } from "@/mocks/data/academic-years";
import { simulateLatency } from "@/mocks/simulate";
import type { AcademicYear } from "@/types/academic-year";

export const academicYearMockHandlers = {
  async list(): Promise<AcademicYear[]> {
    return simulateLatency(mockAcademicYears);
  },
};
