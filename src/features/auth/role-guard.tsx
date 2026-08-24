"use client";

import { useAuth } from "./use-auth";
import { FullPageLoader } from "@/components/feedback/full-page-loader";
import { AccessDenied } from "@/components/feedback/access-denied";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";
import type { Role } from "@/types/user";

/**
 * UI-only gate: hides routes the current user's role list doesn't cover.
 * The backend re-validates every request regardless of what this renders.
 */
export function RoleGuard({ allowed, children }: { allowed: Role[]; children: React.ReactNode }) {
  const { currentUser, isLoadingCurrentUser, currentUserError, refetchCurrentUser, hasRole } = useAuth();

  if (isLoadingCurrentUser) {
    return <FullPageLoader label="Đang tải thông tin người dùng..." />;
  }

  if (currentUserError || !currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <ErrorState
          title="Không thể tải thông tin người dùng"
          description={currentUserError ? toUserMessage(currentUserError) : undefined}
          onRetry={refetchCurrentUser}
        />
      </div>
    );
  }

  if (!hasRole(allowed)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}
