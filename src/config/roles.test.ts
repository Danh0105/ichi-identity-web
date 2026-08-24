import { describe, expect, it } from "vitest";
import { resolveHomePath } from "./roles";

describe("resolveHomePath (role redirect)", () => {
  it("sends a STUDENT to the student dashboard", () => {
    expect(resolveHomePath(["STUDENT"])).toBe("/student/dashboard");
  });

  it("sends a TEACHER to the teacher dashboard", () => {
    expect(resolveHomePath(["TEACHER"])).toBe("/teacher/dashboard");
  });

  it("sends SCHOOL_ADMIN and ICHI_ADMIN to the admin dashboard", () => {
    expect(resolveHomePath(["SCHOOL_ADMIN"])).toBe("/admin/dashboard");
    expect(resolveHomePath(["ICHI_ADMIN"])).toBe("/admin/dashboard");
  });

  it("sends a PARENT to the student dashboard (no dedicated parent portal yet)", () => {
    expect(resolveHomePath(["PARENT"])).toBe("/student/dashboard");
  });

  it("prioritizes admin over student/teacher for multi-role users", () => {
    expect(resolveHomePath(["STUDENT", "ICHI_ADMIN"])).toBe("/admin/dashboard");
    expect(resolveHomePath(["TEACHER", "SCHOOL_ADMIN"])).toBe("/admin/dashboard");
  });

  it("prioritizes teacher over student when both are present", () => {
    expect(resolveHomePath(["STUDENT", "TEACHER"])).toBe("/teacher/dashboard");
  });

  it("falls back to /login when there are no roles (never loops)", () => {
    expect(resolveHomePath([])).toBe("/login");
  });
});
