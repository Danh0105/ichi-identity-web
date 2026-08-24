import type { AccountStatus } from "./user";
import type { GoogleWorkspaceIdentityStatus } from "./google-workspace";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface Student {
  id: string;
  studentCode: string;
  displayName: string;
  username: string;
  email?: string | null;
  dateOfBirth?: string | null;
  gender?: Gender | null;
  schoolId: string;
  schoolName: string;
  classId: string;
  className: string;
  parentName?: string | null;
  parentPhone?: string | null;
  status: AccountStatus;
  currentLesson?: string;
  progress?: number;
  createdAt: string;
}

export interface StudentFormValues {
  displayName: string;
  email?: string;
  dateOfBirth: string;
  gender: Gender;
  schoolId: string;
  classId: string;
  parentName?: string;
  parentPhone?: string;
}

export interface StudentFilters {
  search?: string;
  schoolId?: string;
  classId?: string;
  status?: AccountStatus;
  googleStatus?: GoogleWorkspaceIdentityStatus;
  page?: number;
  limit?: number;
}

export interface StudentHistoryEntry {
  id: string;
  time: string;
  action: string;
  detail?: string;
}
