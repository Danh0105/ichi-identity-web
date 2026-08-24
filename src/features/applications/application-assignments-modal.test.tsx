import { describe, expect, it } from "vitest";
import { buildApplicationAssignmentInput } from "./application-assignments-modal";

describe("buildApplicationAssignmentInput", () => {
  it.each([
    ["USER", "user-1", { targetType: "USER", userId: "user-1" }],
    ["CLASS", "class-1", { targetType: "CLASS", classId: "class-1" }],
    ["SCHOOL", "school-1", { targetType: "SCHOOL", schoolId: "school-1" }],
    ["COURSE", "course-1", { targetType: "COURSE", courseId: "course-1" }],
  ] as const)("builds the %s assignment body", (targetType, targetId, expected) => {
    expect(buildApplicationAssignmentInput(targetType, targetId)).toEqual(expected);
  });
});
