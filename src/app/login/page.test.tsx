import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "./page";
import { AuthContext } from "@/features/auth/auth-context";
import type { AuthContextValue } from "@/features/auth/auth-types";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

function renderLogin(overrides: Partial<AuthContextValue> = {}) {
  const value: AuthContextValue = {
    status: "unauthenticated",
    isAuthenticated: false,
    currentUser: null,
    isLoadingCurrentUser: false,
    currentUserError: null,
    refetchCurrentUser: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    openAccountManagement: vi.fn(),
    hasRole: () => false,
    ...overrides,
  };

  render(
    <AuthContext.Provider value={value}>
      <LoginPage />
    </AuthContext.Provider>,
  );

  return value;
}

describe("LoginPage", () => {
  it("renders the new ICHI SKILL branding and learning benefits", () => {
    renderLogin();

    expect(screen.getByAltText("ICHI SKILL")).toHaveAttribute("src", expect.stringContaining("ichi-skill-logo.png"));
    expect(screen.getByRole("heading", { name: "Chào mừng bạn trở lại" })).toBeInTheDocument();
    expect(screen.getByText("Khơi mở tiềm năng,")).toBeInTheDocument();
    expect(screen.getByText("Lộ trình học tập cá nhân")).toBeInTheDocument();
    expect(screen.getByText("Đăng nhập an toàn")).toBeInTheDocument();
  });

  it("starts the existing authentication flow from the primary action", async () => {
    const user = userEvent.setup();
    const login = vi.fn();
    renderLogin({ login });

    await user.click(screen.getByRole("button", { name: "Đăng nhập ngay" }));

    expect(login).toHaveBeenCalledTimes(1);
  });
});
