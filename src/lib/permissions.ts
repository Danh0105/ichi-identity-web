import type { Role } from "@/types/user";

/**
 * UI-only permission helpers used to hide/show controls. The backend is the
 * final authority on every mutation - these never gate an actual API call.
 */
export function hasRole(userRoles: Role[] | undefined, allowed: Role[]): boolean {
  if (!userRoles || userRoles.length === 0) return false;
  return userRoles.some((role) => allowed.includes(role));
}

export function canManageStudents(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["TEACHER", "SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

export function canManageTeachers(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

export function canManageSchools(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["ICHI_ADMIN"]);
}

export function canManageClasses(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

export function canManageApplications(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["ICHI_ADMIN"]);
}

export function canViewAuditLogs(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

export function canImportStudents(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

/** Retry/sync a student's Google Workspace identity. TEACHER can only view (no mutation). */
export function canManageGoogleWorkspace(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["SCHOOL_ADMIN", "ICHI_ADMIN"]);
}

export function isIchiAdmin(roles: Role[] | undefined): boolean {
  return hasRole(roles, ["ICHI_ADMIN"]);
}
