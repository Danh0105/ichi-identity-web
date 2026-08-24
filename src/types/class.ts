export type ClassStatus = "ACTIVE" | "ARCHIVED";

export interface SchoolClass {
  id: string;
  code: string;
  name: string;
  grade: number;
  academicYearId: string;
  /** Display name, e.g. "2026-2027" — resolved server-side, not editable directly. */
  academicYear: string;
  schoolId: string;
  schoolName: string;
  studentCount: number;
  /** Always 0 in Phase 1 — Learning Progress is out of scope. */
  progress: number;
  status: ClassStatus;
  /** Google Workspace OU path (School/Grade/Class chain) — null until auto-creation first succeeds. */
  googleOrgUnitPath: string | null;
}

export interface ClassFormValues {
  schoolId: string;
  academicYearId: string;
  name: string;
  grade: number;
  /** Only meaningful on update — new classes always start ACTIVE. */
  status?: ClassStatus;
}
