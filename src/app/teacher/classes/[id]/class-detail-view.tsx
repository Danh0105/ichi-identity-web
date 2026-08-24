"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Tabs } from "@/components/ui/tabs";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { StatusBadge } from "@/components/ui/badge";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { useClass, useClassOrgUnitStatus } from "@/features/classes/hooks";
import { useStudents } from "@/features/students/hooks";
import { OrgUnitStatusCard } from "@/features/integrations/google-workspace/components/org-unit-status-card";
import { isApiError, toUserMessage } from "@/services/api/api-error";
import type { Student } from "@/types/student";

const TABS = [
  { value: "students", label: "Học sinh" },
  { value: "progress", label: "Tiến độ" },
  { value: "assignments", label: "Bài tập" },
  { value: "stats", label: "Thống kê" },
  { value: "google-workspace", label: "Google Workspace" },
];

const columns: DataTableColumn<Student>[] = [
  { key: "studentCode", header: "Mã học sinh", render: (s) => s.studentCode },
  {
    key: "displayName",
    header: "Họ tên",
    render: (s) => (
      <Link href={`/teacher/students/${s.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
        {s.displayName}
      </Link>
    ),
  },
  { key: "status", header: "Trạng thái", render: (s) => <StatusBadge map={ACCOUNT_STATUS_MAP} status={s.status} /> },
  { key: "currentLesson", header: "Bài hiện tại", render: (s) => s.currentLesson ?? "—" },
  {
    key: "progress",
    header: "Tiến độ",
    render: (s) => (
      <div className="w-28">
        <ProgressBar value={s.progress ?? 0} showLabel />
      </div>
    ),
  },
  {
    key: "action",
    header: "",
    render: (s) => (
      <Link href={`/teacher/students/${s.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
        Xem
      </Link>
    ),
  },
];

export function ClassDetailView({ classId }: { classId: string }) {
  const [tab, setTab] = useState("students");
  const klass = useClass(classId);
  const students = useStudents({ classId, limit: 100 });
  const orgUnitStatus = useClassOrgUnitStatus(classId);

  if (klass.isLoading) return <SkeletonCard />;

  if (klass.isError) {
    if (isApiError(klass.error) && klass.error.status === 404) {
      return <NotFoundState title="Không tìm thấy lớp học" backHref="/teacher/classes" />;
    }
    return <ErrorState description={toUserMessage(klass.error)} onRetry={klass.refetch} />;
  }

  const data = klass.data!;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.name}
        description={`${data.studentCount} học sinh · Năm học ${data.academicYear}`}
        breadcrumb={[{ label: "Lớp học", href: "/teacher/classes" }, { label: data.name }]}
      />

      <Tabs items={TABS} value={tab} onChange={setTab} />

      {tab === "students" && (
        <DataTable
          columns={columns}
          data={students.data?.items ?? []}
          rowKey={(s) => s.id}
          isLoading={students.isLoading}
          emptyTitle="Chưa có học sinh"
        />
      )}

      {tab === "progress" && (
        <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4">
          {(students.data?.items ?? []).map((s) => (
            <div key={s.id} className="flex items-center gap-3 py-1.5">
              <span className="w-40 shrink-0 truncate text-sm text-slate-700">{s.displayName}</span>
              <ProgressBar value={s.progress ?? 0} showLabel className="flex-1" />
            </div>
          ))}
          {students.data?.items.length === 0 && <EmptyState title="Chưa có dữ liệu tiến độ" />}
        </div>
      )}

      {tab === "assignments" && (
        <EmptyState title="Chưa có bài tập" description="Bài tập của lớp sẽ hiển thị khi được giao." />
      )}

      {tab === "stats" && (
        <EmptyState title="Thống kê đang được cập nhật" description="Số liệu thống kê chi tiết sẽ sớm có mặt." />
      )}

      {tab === "google-workspace" && <OrgUnitStatusCard query={orgUnitStatus} />}
    </div>
  );
}
