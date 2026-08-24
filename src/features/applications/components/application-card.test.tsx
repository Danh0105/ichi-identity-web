import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApplicationCard } from "./application-card";
import type { Application } from "@/types/application";

const mocks = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  showToast: vi.fn(),
  isPending: false,
}));

vi.mock("@/features/applications/hooks", () => ({
  useLaunchApplication: () => ({ mutateAsync: mocks.mutateAsync, isPending: mocks.isPending }),
}));

vi.mock("@/components/feedback/toast-provider", () => ({
  useToast: () => ({ showToast: mocks.showToast }),
}));

const samlApplication: Application = {
  id: "canva-from-api",
  code: "CANVA",
  name: "Canva Education",
  description: "Thiết kế sáng tạo",
  integrationType: "SAML",
  status: "ACTIVE",
  launchUrl: "https://must-not-be-used.example/direct",
};

describe("ApplicationCard", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    mocks.isPending = false;
  });

  it("shows the SSO badge and launches only with the backend response URL", async () => {
    const tabAssign = vi.fn();
    const fakeTab = {
      opener: window,
      document: { title: "" },
      location: { assign: tabAssign },
      close: vi.fn(),
    };
    vi.spyOn(window, "open").mockReturnValue(fakeTab as unknown as Window);
    mocks.mutateAsync.mockResolvedValue({
      redirectUrl: "https://identity.example.test/saml/canva",
      launchMethod: "NEW_TAB",
    });
    const user = userEvent.setup();
    render(<ApplicationCard application={samlApplication} />);

    expect(screen.getByText("Đăng nhập một lần")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mở ứng dụng" }));

    await waitFor(() => expect(mocks.mutateAsync).toHaveBeenCalledWith("canva-from-api"));
    expect(tabAssign).toHaveBeenCalledWith("https://identity.example.test/saml/canva");
    expect(tabAssign).not.toHaveBeenCalledWith(samlApplication.launchUrl);
    expect(fakeTab.opener).toBeNull();
  });

  it("prevents duplicate launch requests while the first request is unresolved", async () => {
    vi.spyOn(window, "open").mockReturnValue({
      opener: null,
      document: { title: "" },
      location: { assign: vi.fn() },
      close: vi.fn(),
    } as unknown as Window);
    mocks.mutateAsync.mockReturnValue(new Promise(() => {}));
    const user = userEvent.setup();
    render(<ApplicationCard application={samlApplication} />);

    const button = screen.getByRole("button", { name: "Mở ứng dụng" });
    await user.dblClick(button);

    expect(mocks.mutateAsync).toHaveBeenCalledTimes(1);
  });

  it("does not persist the backend redirect URL when a popup is blocked", async () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    mocks.mutateAsync.mockResolvedValue({
      redirectUrl: "https://identity.example.test/saml/with-relay-state",
      launchMethod: "NEW_TAB",
    });
    const user = userEvent.setup();
    const { container } = render(<ApplicationCard application={samlApplication} />);

    await user.click(screen.getByRole("button", { name: "Mở ứng dụng" }));

    expect(await screen.findByRole("button", { name: "Thử mở lại trong tab mới" })).toBeInTheDocument();
    expect(container.querySelector('[href="https://identity.example.test/saml/with-relay-state"]')).toBeNull();
  });
});
