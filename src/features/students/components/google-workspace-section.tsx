"use client";

import { useState } from "react";
import { KeyRound, RefreshCcw, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { useToast } from "@/components/feedback/toast-provider";
import { GOOGLE_WORKSPACE_STATUS_MAP } from "@/lib/status";
import { formatDateTime } from "@/lib/date";
import { useCurrentUser } from "@/hooks/use-current-user";
import { canManageGoogleWorkspace } from "@/lib/permissions";
import { useExternalIdentities, useRetryGoogleWorkspace, useSyncGoogleWorkspace } from "@/features/students/hooks";
import { toUserMessage } from "@/services/api/api-error";
import { GoogleWorkspaceResetPasswordModal } from "./google-workspace-reset-password-modal";

/**
 * Read-only for everyone the backend allows to view (ICHI_ADMIN, SCHOOL_ADMIN,
 * TEACHER); Retry/Sync only render for SCHOOL_ADMIN/ICHI_ADMIN, so this same
 * component works unmodified on both the admin and teacher student detail
 * pages - the role check happens once here instead of being duplicated per page.
 */
export function GoogleWorkspaceSection({ studentId }: { studentId: string }) {
  const { user } = useCurrentUser();
  const canManage = canManageGoogleWorkspace(user?.roles);
  const identities = useExternalIdentities(studentId);
  const retry = useRetryGoogleWorkspace(studentId);
  const sync = useSyncGoogleWorkspace(studentId);
  const { showToast } = useToast();
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const currentEmail = identities.data?.[0]?.externalEmail ?? null;

  async function handleRetry() {
    try {
      await retry.mutateAsync();
      showToast("Đã thử cấp lại Google Workspace", "success");
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleSync() {
    try {
      await sync.mutateAsync();
      showToast("Đồng bộ Google Workspace thành công", "success");
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  let body: React.ReactNode;

  if (identities.isLoading) {
    body = <SkeletonCard />;
  } else if (identities.isError) {
    body = <ErrorState description={toUserMessage(identities.error)} onRetry={identities.refetch} />;
  } else if (!identities.data || identities.data.length === 0) {
    body = (
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-500">Chưa được cấp Google Workspace</p>
      </div>
    );
  } else {
    const identity = identities.data[0];
    body = (
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge map={GOOGLE_WORKSPACE_STATUS_MAP} status={identity.status} />
          {canManage && (
            <div className="flex items-center gap-2">
              {identity.status === "FAILED" && (
                <Button variant="outline" size="sm" onClick={handleRetry} loading={retry.isPending}>
                  <RotateCcw className="size-4" />
                  Thử lại
                </Button>
              )}
              {identity.externalEmail && (
                <Button variant="outline" size="sm" onClick={handleSync} loading={sync.isPending}>
                  <RefreshCcw className="size-4" />
                  Đồng bộ
                </Button>
              )}
              {identity.externalEmail && (
                <Button variant="outline" size="sm" onClick={() => setResetPasswordOpen(true)}>
                  <KeyRound className="size-4" />
                  Đặt lại mật khẩu
                </Button>
              )}
            </div>
          )}
        </div>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Email</dt>
            <dd className="mt-1 text-slate-800">{identity.externalEmail ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">OU</dt>
            <dd className="mt-1 text-slate-800">{identity.orgUnitPath ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Lần đồng bộ gần nhất</dt>
            <dd className="mt-1 text-slate-800">{identity.lastSyncedAt ? formatDateTime(identity.lastSyncedAt) : "—"}</dd>
          </div>
        </dl>
        {identity.status === "FAILED" && identity.lastError && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{identity.lastError}</p>
        )}
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold text-slate-900">Google Workspace</h2>
      {body}
      {currentEmail && (
        <GoogleWorkspaceResetPasswordModal
          open={resetPasswordOpen}
          onClose={() => setResetPasswordOpen(false)}
          studentId={studentId}
          email={currentEmail}
        />
      )}
    </section>
  );
}
