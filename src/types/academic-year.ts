export type AcademicYearStatus = "UPCOMING" | "ACTIVE" | "CLOSED";

export interface AcademicYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: AcademicYearStatus;
}
