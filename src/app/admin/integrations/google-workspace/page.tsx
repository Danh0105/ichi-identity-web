"use client";

import { AlertTriangle, CheckCircle2, RefreshCcw, XCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/data-display/stat-card";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { AccessDenied } from "@/components/feedback/access-denied";
import { useCurrentUser } from "@/hooks/use-current-user";
import { isIchiAdmin } from "@/lib/permissions";
import { useGoogleWorkspaceStatus, useGoogleWorkspaceStats } from "@/features/integrations/google-workspace/hooks";
import { toUserMessage } from "@/services/api/api-error";

const AUTH_MODE_LABEL: Record<string, string> = {
  SERVICE_ACCOUNT_ADMIN_ROLE: "Service Account (Admin Role)",
  DOMAIN_WIDE_DELEGATION: "Domain-Wide Delegation",
};

export default function GoogleWorkspaceIntegrationPage() {
  const { user } = useCurrentUser();
  const status = useGoogleWorkspaceStatus();
  const stats = useGoogleWorkspaceStats();

  if (!isIchiAdmin(user?.roles)) {
    return <AccessDenied description="Chỉ ICHI_ADMIN mới có quyền xem trạng thái tích hợp." />;
  }

  function handleRefresh() {
    status.refetch();
    stats.refetch();
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Google Workspace"
        description="Trạng thái tích hợp cấp phát tài khoản Google Workspace cho học sinh."
        actions={
          <Button variant="outline" onClick={handleRefresh} loading={status.isFetching || stats.isFetching}>
            <RefreshCcw className="size-4" />
            Làm mới
          </Button>
        }
      />

      {status.isLoading && <SkeletonCard />}
      {status.isError && <ErrorState description={toUserMessage(status.error)} onRetry={status.refetch} />}

      {status.data && (
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.data.enabled ? "success" : "neutral"}>
              {status.data.enabled ? "Đã bật" : "Đã tắt"}
            </Badge>
            <Badge tone={status.data.configured ? "success" : "warning"}>
              {status.data.configured ? "Đã cấu hình" : "Chưa cấu hình"}
            </Badge>
            <Badge tone={status.data.apiReachable ? "success" : "danger"}>
              {status.data.apiReachable ? "Kết nối API OK" : "Không kết nối được API"}
            </Badge>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Tên miền học sinh</dt>
              <dd className="mt-1 text-sm text-slate-800">{status.data.studentDomain ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Phương thức xác thực</dt>
              <dd className="mt-1 text-sm text-slate-800">
                {status.data.authMode ? (AUTH_MODE_LABEL[status.data.authMode] ?? status.data.authMode) : "—"}
              </dd>
            </div>
          </dl>

          {!status.data.apiReachable && status.data.error && (
            <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-rose-800">Không thể kết nối tới Google Workspace API</p>
                <p className="mt-0.5 text-sm text-rose-700">{status.data.error}</p>
              </div>
            </div>
          )}

          {status.data.apiReachable && (
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
              Kết nối tới Google Workspace API đang hoạt động bình thường.
            </div>
          )}
          {!status.data.enabled && (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <XCircle className="size-4 shrink-0" aria-hidden="true" />
              Tính năng cấp phát Google Workspace hiện đang tắt.
            </div>
          )}
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-slate-900">Thống kê theo trạng thái</h2>

        {stats.isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {stats.isError && <ErrorState description={toUserMessage(stats.error)} onRetry={stats.refetch} />}

        {stats.data && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <StatCard label="Đang chờ" value={stats.data.pending} />
            <StatCard label="Đang cấp phát" value={stats.data.provisioning} />
            <StatCard label="Hoạt động" value={stats.data.active} />
            <StatCard label="Đã tạm khóa" value={stats.data.suspended} tone="warning" />
            <StatCard label="Thất bại" value={stats.data.failed} tone="danger" />
            <StatCard label="Đã hủy" value={stats.data.deprovisioned} />
          </div>
        )}
      </section>
    </div>
  );
}
