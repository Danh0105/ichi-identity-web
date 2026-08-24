import type { Role } from "@/types/user";

export const ROLES = {
  STUDENT: "STUDENT",
  TEACHER: "TEACHER",
  PARENT: "PARENT",
  SCHOOL_ADMIN: "SCHOOL_ADMIN",
  ICHI_ADMIN: "ICHI_ADMIN",
} as const satisfies Record<string, Role>;

export const ROLE_LABEL: Record<Role, string> = {
  STUDENT: "Học sinh",
  TEACHER: "Giáo viên",
  PARENT: "Phụ huynh",
  SCHOOL_ADMIN: "Quản trị trường",
  ICHI_ADMIN: "Quản trị ICHI",
};

/** Where a user lands right after login, chosen by role priority. */
const ROLE_REDIRECT_PRIORITY: { role: Role; path: string }[] = [
  { role: "ICHI_ADMIN", path: "/admin/dashboard" },
  { role: "SCHOOL_ADMIN", path: "/admin/dashboard" },
  { role: "TEACHER", path: "/teacher/dashboard" },
  { role: "STUDENT", path: "/student/dashboard" },
  { role: "PARENT", path: "/student/dashboard" },
];

export function resolveHomePath(roles: Role[]): string {
  const match = ROLE_REDIRECT_PRIORITY.find((entry) => roles.includes(entry.role));
  return match?.path ?? "/login";
}

export const STUDENT_ROLES: Role[] = ["STUDENT"];
export const TEACHER_AREA_ROLES: Role[] = ["TEACHER", "SCHOOL_ADMIN", "ICHI_ADMIN"];
export const ADMIN_AREA_ROLES: Role[] = ["SCHOOL_ADMIN", "ICHI_ADMIN"];
