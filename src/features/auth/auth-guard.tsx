"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "./use-auth";
import { FullPageLoader } from "@/components/feedback/full-page-loader";
import { ErrorState } from "@/components/feedback/error-state";
import { registerLoginAttempt, hasExceededLoginAttempts, clearLoginAttempts } from "./login-attempt-guard";

/**
 * Ensures a user is authenticated before rendering protected routes.
 *
 * A persistent backend 401 (e.g. token-validation misconfiguration, not an
 * actually expired token) sets status to "unauthenticated" via
 * handleSessionExpired. Because Keycloak instantly re-approves an already
 * active session, redirecting on every "unauthenticated" without a limit
 * turns that into an infinite full-page reload loop. Each retry is a real
 * page reload, so `hasExceededLoginAttempts()` - a plain sessionStorage
 * read - naturally reflects the latest count on every fresh render; no
 * local React state is needed to track it.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { status, login } = useAuth();
  const pathname = usePathname();
  const blocked = status === "unauthenticated" && hasExceededLoginAttempts();

  useEffect(() => {
    if (status === "unauthenticated" && !hasExceededLoginAttempts()) {
      registerLoginAttempt();
      login(pathname);
    }
  }, [status, pathname, login]);

  if (blocked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <ErrorState
          title="Không thể đăng nhập tự động"
          description="Đã thử đăng nhập lại nhiều lần liên tiếp nhưng không thành công. Vui lòng thử lại."
          onRetry={() => {
            clearLoginAttempts();
            login(pathname);
          }}
        />
      </div>
    );
  }

  if (status === "authenticated") {
    return <>{children}</>;
  }

  return <FullPageLoader label="Đang xác thực..." />;
}
