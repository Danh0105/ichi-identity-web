import type { AccountStatus } from "./user";

export interface Teacher {
  id: string;
  teacherCode: string;
  displayName: string;
  username: string;
  email?: string | null;
  phone?: string | null;
  schoolId: string;
  schoolName: string;
  classes: { id: string; name: string; role?: string }[];
  status: AccountStatus;
  createdAt: string;
}

export interface TeacherFormValues {
  displayName: string;
  email?: string;
  phone?: string;
  schoolId: string;
  classIds: string[];
}
