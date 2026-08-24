import { describe, expect, it } from "vitest";
import { teacherFormSchema } from "./teacher-form";

const values = {
  displayName: "Nguyễn Văn Giáo Viên",
  email: "teacher@tenant.edu.vn",
  phone: "0912345678",
  schoolId: "school-from-api",
  classIds: ["class-from-api"],
};

describe("teacherFormSchema", () => {
  it("accepts a valid optional email", () => {
    expect(teacherFormSchema.safeParse(values).success).toBe(true);
  });

  it("rejects an invalid email", () => {
    expect(teacherFormSchema.safeParse({ ...values, email: "not-an-email" }).success).toBe(false);
  });
});
