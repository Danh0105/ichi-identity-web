import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthGuard } from "./auth-guard";
import { AuthContext } from "./auth-context";
import type { AuthContextValue, AuthStatus } from "./auth-types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/dashboard",
}));

function renderGuard(status: AuthStatus, login = vi.fn()) {
  const value: AuthContextValue = {
    status,
    isAuthenticated: status === "authenticated",
    currentUser: null,
    isLoadingCurrentUser: false,
    currentUserError: null,
    refetchCurrentUser: vi.fn(),
    login,
    logout: vi.fn(),
    openAccountManagement: vi.fn(),
    hasRole: () => false,
  };

  render(
    <AuthContext.Provider value={value}>
      <AuthGuard>
        <div>Protected content</div>
      </AuthGuard>
    </AuthContext.Provider>,
  );

  return { login };
}

describe("AuthGuard", () => {
  beforeEach(() => {
    // Each test starts with a clean loop-protection counter (sessionStorage).
    sessionStorage.clear();
  });

  it("shows a loader and does not render children while initializing", () => {
    const { login } = renderGuard("initializing");
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("redirects to Keycloak login exactly once when unauthenticated, without rendering children", () => {
    const { login } = renderGuard("unauthenticated");
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
    expect(login).toHaveBeenCalledTimes(1);
    expect(login).toHaveBeenCalledWith("/admin/dashboard");
  });

  it("renders children once authenticated, without redirecting", () => {
    const { login } = renderGuard("authenticated");
    expect(screen.getByText("Protected content")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("stops auto-redirecting and shows a manual-retry error after repeated unauthenticated attempts", () => {
    // Simulate several prior full-page-reload attempts within the window
    // (each real reload registers one attempt in sessionStorage before
    // this test's synthetic render even mounts).
    sessionStorage.setItem(
      "ichi_auth_login_attempts",
      JSON.stringify([Date.now(), Date.now(), Date.now()]),
    );

    const { login } = renderGuard("unauthenticated");

    expect(login).not.toHaveBeenCalled();
    expect(screen.getByText("Không thể đăng nhập tự động")).toBeInTheDocument();
    expect(screen.queryByText("Protected content")).not.toBeInTheDocument();
  });
});
