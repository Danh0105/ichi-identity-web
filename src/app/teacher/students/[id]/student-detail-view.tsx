"use client";

import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { formatDate } from "@/lib/date";
import { useStudent } from "@/features/students/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { isApiError, toUserMessage } from "@/services/api/api-error";
import { GoogleWorkspaceSection } from "@/features/students/components/google-workspace-section";

export function TeacherStudentDetailView({ studentId }: { studentId: string }) {
  const student = useStudent(studentId);

  if (student.isLoading) return <SkeletonCard />;

  if (student.isError) {
    if (isApiError(student.error) && student.error.status === 404) {
      return <NotFoundState title="Không tìm thấy học sinh" backHref="/teacher/students" />;
    }
    return <ErrorState description={toUserMessage(student.error)} onRetry={student.refetch} />;
  }

  const data = student.data!;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.displayName}
        breadcrumb={[{ label: "Học sinh", href: "/teacher/students" }, { label: data.displayName }]}
      />

      <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <Avatar name={data.displayName} size="lg" />
          <div>
            <p className="text-base font-semibold text-slate-900">{data.displayName}</p>
            <p className="text-sm text-slate-500">{data.studentCode}</p>
          </div>
          <StatusBadge map={ACCOUNT_STATUS_MAP} status={data.status} className="ml-auto" />
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Lớp</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.className}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Ngày sinh</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.dateOfBirth ? formatDate(data.dateOfBirth) : "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Email</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Phụ huynh</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.parentName ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">SĐT phụ huynh</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.parentPhone ?? "—"}</dd>
          </div>
        </dl>

        <div>
          <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">Tiến độ học tập</p>
          <ProgressBar value={data.progress ?? 0} showLabel />
        </div>
      </div>

      <GoogleWorkspaceSection studentId={studentId} />
    </div>
  );
}
