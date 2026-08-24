"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/use-auth";
import { resolveHomePath } from "@/config/roles";
import { FullPageLoader } from "@/components/feedback/full-page-loader";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";

/**
 * Pure router based on auth state - it never triggers a Keycloak redirect
 * itself. That's `/login`'s job (on button click) or `AuthGuard`'s (on a
 * protected route, with its own loop-breaking guard). Calling `login()`
 * straight from here as well used to create a second, unguarded path into
 * the auto-redirect loop that guard exists to prevent.
 */
export default function Home() {
  const { status, currentUser, currentUserError, isLoadingCurrentUser, refetchCurrentUser, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }
    if (status === "authenticated" && currentUser) {
      router.replace(resolveHomePath(currentUser.roles));
    }
  }, [status, currentUser, router]);

  if (status === "authenticated" && currentUserError && !isLoadingCurrentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-sm">
          <ErrorState
            title="Không thể tải thông tin tài khoản"
            description={toUserMessage(currentUserError)}
            onRetry={refetchCurrentUser}
          />
          <button type="button" onClick={logout} className="mt-3 w-full text-center text-sm font-medium text-slate-500 hover:text-slate-700">
            Đăng xuất và thử lại
          </button>
        </div>
      </div>
    );
  }

  return <FullPageLoader label="Đang chuyển hướng..." />;
}
