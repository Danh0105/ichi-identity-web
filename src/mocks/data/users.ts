import type { CurrentUser, Role } from "@/types/user";
import { ROLES } from "@/config/roles";

type ProfileByRole = Record<Role, Omit<CurrentUser, "roles">>;

const PROFILES: ProfileByRole = {
  STUDENT: {
    id: "student-demo",
    username: "HS000123",
    displayName: "Nguyễn Văn An",
    schools: [{ id: "school-1", name: "Trường Tiểu học ABC" }],
    classes: [{ id: "class-1", name: "Lớp 3A" }],
    status: "ACTIVE",
  },
  TEACHER: {
    id: "teacher-demo",
    username: "GV000001",
    displayName: "Trần Thị Minh Hạnh",
    schools: [{ id: "school-1", name: "Trường Tiểu học ABC" }],
    classes: [{ id: "class-1", name: "Lớp 3A" }],
    status: "ACTIVE",
  },
  PARENT: {
    id: "parent-demo",
    username: "PH000001",
    displayName: "Nguyễn Văn Bình",
    schools: [{ id: "school-1", name: "Trường Tiểu học ABC" }],
    classes: [{ id: "class-1", name: "Lớp 3A" }],
    status: "ACTIVE",
  },
  SCHOOL_ADMIN: {
    id: "school-admin-demo",
    username: "SA000001",
    displayName: "Đỗ Thị Kim Ngân",
    schools: [{ id: "school-1", name: "Trường Tiểu học ABC" }],
    classes: [],
    status: "ACTIVE",
  },
  ICHI_ADMIN: {
    id: "ichi-admin-demo",
    username: "IA000001",
    displayName: "Vũ Minh Quân",
    schools: [
      { id: "school-1", name: "Trường Tiểu học ABC" },
      { id: "school-2", name: "Trường THCS XYZ" },
    ],
    classes: [],
    status: "ACTIVE",
  },
};

const ROLE_PRIORITY: Role[] = [ROLES.ICHI_ADMIN, ROLES.SCHOOL_ADMIN, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT];

/**
 * Builds a mock `/me` payload from the roles present on the real Keycloak
 * token, so the SSO login round-trip is genuine while only the business
 * profile (school/class/display name) is stubbed until the backend exists.
 */
export function buildMockCurrentUser(realmRoles: string[]): CurrentUser {
  const roles = ROLE_PRIORITY.filter((role) => realmRoles.includes(role));
  const primaryRole = roles[0] ?? ROLES.STUDENT;
  const profile = PROFILES[primaryRole];

  return {
    ...profile,
    roles: roles.length > 0 ? roles : [ROLES.STUDENT],
  };
}
