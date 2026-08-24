import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminApplicationsPage from "./page";
import type { Application, ApplicationFormValues } from "@/types/application";

const createdApplication: Application = {
  id: "application-from-api",
  code: "TEST_APP",
  name: "Ứng dụng kiểm thử",
  description: "Ứng dụng kiểm thử",
  integrationType: "EXTERNAL_LINK",
  status: "ACTIVE",
};

const formValues: ApplicationFormValues = {
  code: createdApplication.code,
  name: createdApplication.name,
  description: createdApplication.description ?? "",
  integrationType: createdApplication.integrationType,
  status: createdApplication.status,
};

const mocks = vi.hoisted(() => ({
  applications: [] as Application[],
  createApplication: vi.fn(),
  updateApplication: vi.fn(),
  showToast: vi.fn(),
  refetch: vi.fn(),
}));

vi.mock("@/hooks/use-current-user", () => ({
  useCurrentUser: () => ({ user: { roles: ["ICHI_ADMIN"] } }),
}));

vi.mock("@/components/feedback/toast-provider", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

vi.mock("@/features/applications/hooks", () => ({
  useApplications: () => ({
    data: mocks.applications,
    isLoading: false,
    isError: false,
    error: null,
    refetch: mocks.refetch,
  }),
  useCreateApplication: () => ({ mutateAsync: mocks.createApplication, isPending: false }),
  useUpdateApplication: () => ({ mutateAsync: mocks.updateApplication, isPending: false }),
}));

vi.mock("@/features/applications/application-form", () => ({
  ApplicationFormModal: ({
    open,
    onSubmit,
  }: {
    open: boolean;
    onSubmit: (values: ApplicationFormValues) => void;
  }) => open
    ? <button type="button" onClick={() => onSubmit(formValues)}>Lưu ứng dụng mock</button>
    : null,
}));

vi.mock("@/features/applications/application-assignments-modal", () => ({
  ApplicationAssignmentsModal: ({ afterCreate }: { afterCreate?: boolean }) => (
    <div data-testid="assignment-step">{afterCreate ? "Sau khi tạo" : "Quản lý hiện có"}</div>
  ),
}));

describe("AdminApplicationsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.applications = [];
    mocks.createApplication.mockResolvedValue(createdApplication);
  });

  it("opens the assignment step after creating a catalog application", async () => {
    const user = userEvent.setup();
    render(<AdminApplicationsPage />);

    await user.click(screen.getByRole("button", { name: "Thêm ứng dụng" }));
    await user.click(screen.getByRole("button", { name: "Lưu ứng dụng mock" }));

    await waitFor(() => expect(screen.getByTestId("assignment-step")).toHaveTextContent("Sau khi tạo"));
    expect(mocks.showToast).toHaveBeenCalledWith("Đã thêm ứng dụng vào danh mục", "success");
  });

  it("opens assignment management from the catalog row", async () => {
    mocks.applications = [createdApplication];
    const user = userEvent.setup();
    render(<AdminApplicationsPage />);

    await user.click(screen.getByRole("button", { name: "Quản lý quyền" }));

    expect(screen.getByTestId("assignment-step")).toHaveTextContent("Quản lý hiện có");
  });
});
