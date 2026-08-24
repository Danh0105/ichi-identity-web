import { describe, expect, it } from "vitest";
import { studentMockHandlers } from "./students";

describe("studentMockHandlers.create", () => {
  it("generates the student code and username when the create payload omits them", async () => {
    const student = await studentMockHandlers.create({
      displayName: "Học Sinh Tự Sinh Mã",
      email: "generated@tenant.edu.vn",
      dateOfBirth: "2015-05-20",
      gender: "MALE",
      schoolId: "school-1",
      classId: "class-1",
    });

    expect(student.studentCode).toMatch(/^HS\d{6}$/);
    expect(student.username).toBe(student.studentCode);
  });
});
