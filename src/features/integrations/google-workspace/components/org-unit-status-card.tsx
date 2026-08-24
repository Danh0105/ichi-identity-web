"use client";

import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { ORG_UNIT_STATUS_MAP } from "@/lib/status";
import { formatDateTime } from "@/lib/date";
import { toUserMessage } from "@/services/api/api-error";
import type { UseQueryResult } from "@tanstack/react-query";
import type { OrgUnitStatus } from "@/types/google-workspace";

/**
 * Read-only: School/Class OUs are created automatically on creation (async,
 * best-effort) — there's no retry/manage action here, only a manual refresh
 * of this view against the latest ProvisioningJob outcome.
 */
export function OrgUnitStatusCard({ query }: { query: UseQueryResult<OrgUnitStatus> }) {
  let body: React.ReactNode;

  if (query.isLoading) {
    body = <SkeletonCard />;
  } else if (query.isError) {
    body = <ErrorState description={toUserMessage(query.error)} onRetry={query.refetch} />;
  } else if (query.data) {
    const { orgUnitPath, status, lastError, lastSyncedAt } = query.data;
    body = (
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge map={ORG_UNIT_STATUS_MAP} status={status} />
          <Button variant="outline" size="sm" onClick={() => query.refetch()} loading={query.isFetching}>
            <RefreshCcw className="size-4" />
            Làm mới
          </Button>
        </div>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Đường dẫn OU</dt>
            <dd className="mt-1 font-mono text-slate-800">{orgUnitPath}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Cập nhật gần nhất</dt>
            <dd className="mt-1 text-slate-800">{lastSyncedAt ? formatDateTime(lastSyncedAt) : "—"}</dd>
          </div>
        </dl>
        {lastError && status !== "SUCCESS" && (
          <p className="text-xs text-rose-700">{lastError}</p>
        )}
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold text-slate-900">Google Workspace — Organizational Unit</h2>
      {body}
    </section>
  );
}
