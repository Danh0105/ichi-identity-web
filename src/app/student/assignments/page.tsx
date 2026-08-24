"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/ui/badge";
import { ASSIGNMENT_STATUS_MAP } from "@/lib/status";
import { formatDate } from "@/lib/date";
import { useMyAssignments } from "@/features/assignments/hooks";
import { SkeletonTable } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";
import type { AssignmentStatus } from "@/types/assignment";

const TABS: { value: AssignmentStatus; label: string }[] = [
  { value: "TODO", label: "Cần làm" },
  { value: "IN_PROGRESS", label: "Đang làm" },
  { value: "COMPLETED", label: "Đã hoàn thành" },
];

export default function StudentAssignmentsPage() {
  const [tab, setTab] = useState<AssignmentStatus>("TODO");
  const assignments = useMyAssignments();

  const grouped = useMemo(() => {
    const counts: Record<AssignmentStatus, number> = { TODO: 0, IN_PROGRESS: 0, COMPLETED: 0 };
    for (const item of assignments.data ?? []) counts[item.status] += 1;
    return counts;
  }, [assignments.data]);

  const filtered = (assignments.data ?? []).filter((item) => item.status === tab);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Bài tập" description="Theo dõi tiến độ làm bài tập của em." />

      <Tabs
        value={tab}
        onChange={(value) => setTab(value as AssignmentStatus)}
        items={TABS.map((t) => ({ ...t, count: grouped[t.value] }))}
      />

      {assignments.isLoading && <SkeletonTable columns={3} />}
      {assignments.isError && <ErrorState description={toUserMessage(assignments.error)} onRetry={assignments.refetch} />}

      {assignments.isSuccess && filtered.length === 0 && (
        <EmptyState title="Chưa có bài tập" description="Không có bài tập nào trong mục này." />
      )}

      {filtered.length > 0 && (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {filtered.map((assignment) => (
            <div key={assignment.id} className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900">{assignment.title}</p>
                <p className="text-xs text-slate-500">
                  {assignment.courseTitle} · Hạn {formatDate(assignment.deadline)}
                  {assignment.score !== undefined && ` · Điểm ${assignment.score}`}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge map={ASSIGNMENT_STATUS_MAP} status={assignment.status} />
                <button type="button" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  Mở
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
