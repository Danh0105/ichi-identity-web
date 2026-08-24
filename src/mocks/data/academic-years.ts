import type { AcademicYear } from "@/types/academic-year";

export const mockAcademicYears: AcademicYear[] = [
  {
    id: "academic-year-1",
    name: "2025-2026",
    startDate: "2025-09-01T00:00:00.000Z",
    endDate: "2026-05-31T00:00:00.000Z",
    status: "ACTIVE",
  },
  {
    id: "academic-year-2",
    name: "2026-2027",
    startDate: "2026-09-01T00:00:00.000Z",
    endDate: "2027-05-31T00:00:00.000Z",
    status: "UPCOMING",
  },
];
