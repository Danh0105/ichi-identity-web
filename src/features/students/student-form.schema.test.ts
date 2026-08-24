import { describe, expect, it } from "vitest";
import { studentFormSchema } from "./student-form.schema";

const validValues = {
  displayName: "Nguyễn Văn An",
  dateOfBirth: "2016-05-01",
  gender: "MALE" as const,
  schoolId: "school-1",
  classId: "class-1",
  parentName: "Nguyễn Văn Bình",
  parentPhone: "0912345678",
};

describe("studentFormSchema (student form validation)", () => {
  it("accepts a fully valid student", () => {
    const result = studentFormSchema.safeParse(validValues);
    expect(result.success).toBe(true);
  });

  it("accepts a valid student without optional parent fields", () => {
    const { parentName, parentPhone, ...required } = validValues;
    void parentName;
    void parentPhone;
    expect(studentFormSchema.safeParse(required).success).toBe(true);
  });

  it("accepts a new student without a student code because the server generates it", () => {
    expect(studentFormSchema.safeParse(validValues).success).toBe(true);
  });

  it("rejects a missing full name", () => {
    const result = studentFormSchema.safeParse({ ...validValues, displayName: "" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid gender value", () => {
    const result = studentFormSchema.safeParse({ ...validValues, gender: "UNKNOWN" });
    expect(result.success).toBe(false);
  });

  it("rejects a missing school or class selection", () => {
    expect(studentFormSchema.safeParse({ ...validValues, schoolId: "" }).success).toBe(false);
    expect(studentFormSchema.safeParse({ ...validValues, classId: "" }).success).toBe(false);
  });

  it("accepts an optional valid email and rejects an invalid one", () => {
    expect(studentFormSchema.safeParse({ ...validValues, email: "student@tenant.edu.vn" }).success).toBe(true);
    expect(studentFormSchema.safeParse({ ...validValues, email: "not-an-email" }).success).toBe(false);
  });
});
