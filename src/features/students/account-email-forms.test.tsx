import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StudentFormModal } from "./student-form";
import { TeacherFormModal } from "@/features/teachers/teacher-form";

vi.mock("@/features/schools/hooks", () => ({
  useSchools: () => ({ data: [{ id: "school-from-api", name: "Trường từ API" }] }),
}));

vi.mock("@/features/classes/hooks", () => ({
  useClasses: () => ({ data: [{ id: "class-from-api", name: "Lớp từ API" }] }),
}));

describe("account email forms", () => {
  it("creates a student without asking for an email — the backend derives it from Google Workspace", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<StudentFormModal open onClose={vi.fn()} onSubmit={onSubmit} />);

    expect(screen.queryByLabelText("Mã học sinh")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Email trường")).toBeDisabled();
    await user.type(screen.getByLabelText("Họ tên"), "Học Sinh Mới");
    await user.type(screen.getByLabelText("Ngày sinh"), "2015-05-20");
    await user.selectOptions(screen.getByLabelText("Trường"), "school-from-api");
    await user.selectOptions(screen.getByLabelText("Lớp"), "class-from-api");
    await user.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]?.email).toBeUndefined();
    expect(onSubmit.mock.calls[0]?.[0]).not.toHaveProperty("studentCode");
  });

  it("lets an admin edit an existing student's email", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const student = {
      id: "student-1",
      studentCode: "HS000001",
      displayName: "Học Sinh Cũ",
      username: "HS000001",
      email: "old@tenant.edu.vn",
      dateOfBirth: "2015-05-20T00:00:00.000Z",
      schoolId: "school-from-api",
      schoolName: "Trường từ API",
      classId: "class-from-api",
      className: "Lớp từ API",
      status: "ACTIVE" as const,
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    render(<StudentFormModal open onClose={vi.fn()} onSubmit={onSubmit} student={student} />);

    const emailInput = screen.getByLabelText("Email trường");
    await user.clear(emailInput);
    await user.type(emailInput, "student@tenant.edu.vn");
    await user.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]).toEqual(
      expect.objectContaining({ email: "student@tenant.edu.vn" }),
    );
  });

  it("submits a school email from the teacher form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TeacherFormModal open onClose={vi.fn()} onSubmit={onSubmit} />);

    expect(screen.queryByLabelText("Mã giáo viên")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Họ tên"), "Giáo Viên Mới");
    await user.type(screen.getByLabelText("Email trường"), "teacher@tenant.edu.vn");
    await user.selectOptions(screen.getByLabelText("Trường"), "school-from-api");
    await user.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: "teacher@tenant.edu.vn" })),
    );
    expect(onSubmit.mock.calls[0]?.[0]).not.toHaveProperty("teacherCode");
  });
});
