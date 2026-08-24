import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ClassFormModal } from "./class-form";
import type { SchoolClass } from "@/types/class";

vi.mock("@/features/schools/hooks", () => ({
  useSchools: () => ({ data: [{ id: "school-1", name: "Trường Tiểu học ABC" }] }),
}));

vi.mock("@/features/academic-years/hooks", () => ({
  useAcademicYears: () => ({ data: [{ id: "academic-year-2", name: "2026-2027" }] }),
}));

const existingClass: SchoolClass = {
  id: "class-1",
  code: "LOP000042",
  name: "Lớp 3C",
  grade: 3,
  academicYearId: "academic-year-2",
  academicYear: "2026-2027",
  schoolId: "school-1",
  schoolName: "Trường Tiểu học ABC",
  studentCount: 0,
  progress: 0,
  status: "ACTIVE",
  googleOrgUnitPath: "/Students/SCH001/Grade-3/LOP000042",
};

describe("ClassFormModal", () => {
  it("does not ask the admin for a code when creating a class", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ClassFormModal open onClose={vi.fn()} onSubmit={onSubmit} />);

    expect(screen.queryByLabelText("Mã lớp")).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Trường"), "school-1");
    await user.selectOptions(screen.getByLabelText("Năm học"), "academic-year-2");
    await user.type(screen.getByLabelText("Khối"), "3");
    await user.type(screen.getByLabelText("Tên lớp"), "Lớp 3C");
    await user.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          schoolId: "school-1",
          academicYearId: "academic-year-2",
          grade: 3,
          name: "Lớp 3C",
        }),
        expect.anything(),
      ),
    );
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty("code");
  });

  it("shows the server-generated code read-only when editing", () => {
    render(<ClassFormModal open klass={existingClass} onClose={vi.fn()} onSubmit={vi.fn()} />);

    const codeInput = screen.getByLabelText("Mã lớp");
    expect(codeInput).toHaveValue("LOP000042");
    expect(codeInput).toBeDisabled();
  });
});
