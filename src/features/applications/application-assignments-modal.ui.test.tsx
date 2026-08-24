import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApplicationAssignmentsModal } from "./application-assignments-modal";
import type { Application, ApplicationAssignment } from "@/types/application";

const mocks = vi.hoisted(() => ({
  showToast: vi.fn(),
  createAssignment: vi.fn(),
  deleteAssignment: vi.fn(),
  onClose: vi.fn(),
  refetch: vi.fn(),
  assignments: [] as ApplicationAssignment[],
}));

vi.mock("@/components/feedback/toast-provider", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("@/features/applications/hooks", () => ({
  useApplicationAssignments: () => ({
    data: mocks.assignments,
    isLoading: false,
    isError: false,
    error: null,
    refetch: mocks.refetch,
  }),
  useCreateApplicationAssignment: () => ({
    mutateAsync: mocks.createAssignment,
    isPending: false,
  }),
  useDeleteApplicationAssignment: () => ({
    mutateAsync: mocks.deleteAssignment,
    isPending: false,
  }),
}));

vi.mock("@/features/students/hooks", () => ({
  useStudents: () => ({
    data: {
      items: [{ id: "user-from-api", displayName: "Nguyễn Văn An", studentCode: "HS000123" }],
    },
    isLoading: false,
    isError: false,
    error: null,
    refetch: mocks.refetch,
  }),
}));

vi.mock("@/features/classes/hooks", () => ({
  useClasses: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: mocks.refetch }),
}));

vi.mock("@/features/schools/hooks", () => ({
  useSchools: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: mocks.refetch }),
}));

vi.mock("@/features/courses/hooks", () => ({
  useCourses: () => ({ data: [], isLoading: false, isError: false, error: null, refetch: mocks.refetch }),
}));

const application: Application = {
  id: "application-from-api",
  code: "TEST_APP",
  name: "Ứng dụng kiểm thử",
  description: "Ứng dụng kiểm thử",
  integrationType: "EXTERNAL_LINK",
  status: "ACTIVE",
};

describe("ApplicationAssignmentsModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.assignments = [];
    mocks.createAssignment.mockResolvedValue({ id: "assignment-from-api" });
    mocks.deleteAssignment.mockResolvedValue(undefined);
  });

  it("submits the selected API user id and confirms the distinct assignment state", async () => {
    const user = userEvent.setup();
    render(<ApplicationAssignmentsModal open application={application} afterCreate onClose={mocks.onClose} />);

    expect(screen.getByText("Đã thêm ứng dụng vào danh mục")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Học sinh được cấp"), "user-from-api");
    await user.click(screen.getByRole("button", { name: "Cấp quyền" }));

    await waitFor(() =>
      expect(mocks.createAssignment).toHaveBeenCalledWith({ targetType: "USER", userId: "user-from-api" }),
    );
    expect(mocks.showToast).toHaveBeenCalledWith("Đã cấp quyền sử dụng thành công", "success");
  });

  it("warns clearly when the post-create assignment step is skipped", async () => {
    const user = userEvent.setup();
    render(<ApplicationAssignmentsModal open application={application} afterCreate onClose={mocks.onClose} />);

    await user.click(screen.getByRole("button", { name: "Bỏ qua" }));

    expect(mocks.showToast).toHaveBeenCalledWith(
      "Ứng dụng đã được thêm nhưng chưa được cấp cho học sinh, lớp hoặc trường nào.",
      "info",
    );
    expect(mocks.onClose).toHaveBeenCalledOnce();
  });

  it("requires confirmation before revoking an assignment", async () => {
    mocks.assignments = [{
      id: "assignment-from-api",
      applicationId: application.id,
      targetType: "USER",
      userId: "user-from-api",
    }];
    const user = userEvent.setup();
    render(<ApplicationAssignmentsModal open application={application} onClose={mocks.onClose} />);

    await user.click(screen.getByRole("button", { name: /thu hồi quyền của Nguyễn Văn An/i }));
    expect(screen.getByRole("dialog", { name: "Thu hồi quyền sử dụng?" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Thu hồi" }));
    await waitFor(() => expect(mocks.deleteAssignment).toHaveBeenCalledWith("assignment-from-api"));
    expect(mocks.showToast).toHaveBeenCalledWith("Đã thu hồi quyền sử dụng", "success");
  });
});
