import { describe, expect, it } from "vitest";
import {
  canManageApplications,
  canManageClasses,
  canManageSchools,
  canManageStudents,
  canManageTeachers,
  canViewAuditLogs,
  isIchiAdmin,
} from "./permissions";

describe("permission helpers", () => {
  it("allows students no management permissions", () => {
    expect(canManageStudents(["STUDENT"])).toBe(false);
    expect(canManageSchools(["STUDENT"])).toBe(false);
    expect(canViewAuditLogs(["STUDENT"])).toBe(false);
  });

  it("lets teachers manage students but nothing school-wide", () => {
    expect(canManageStudents(["TEACHER"])).toBe(true);
    expect(canManageTeachers(["TEACHER"])).toBe(false);
    expect(canManageSchools(["TEACHER"])).toBe(false);
  });

  it("lets school admins manage students, teachers, and classes but not schools", () => {
    expect(canManageStudents(["SCHOOL_ADMIN"])).toBe(true);
    expect(canManageTeachers(["SCHOOL_ADMIN"])).toBe(true);
    expect(canManageClasses(["SCHOOL_ADMIN"])).toBe(true);
    expect(canManageSchools(["SCHOOL_ADMIN"])).toBe(false);
    expect(canManageApplications(["SCHOOL_ADMIN"])).toBe(false);
  });

  it("only ICHI_ADMIN can manage schools and applications", () => {
    expect(canManageSchools(["ICHI_ADMIN"])).toBe(true);
    expect(canManageApplications(["ICHI_ADMIN"])).toBe(true);
    expect(isIchiAdmin(["ICHI_ADMIN"])).toBe(true);
    expect(isIchiAdmin(["SCHOOL_ADMIN"])).toBe(false);
  });

  it("respects multi-role users (any matching role grants access)", () => {
    expect(canManageSchools(["STUDENT", "ICHI_ADMIN"])).toBe(true);
  });

  it("treats missing/empty roles as no permissions", () => {
    expect(canManageStudents(undefined)).toBe(false);
    expect(canManageStudents([])).toBe(false);
  });
});
