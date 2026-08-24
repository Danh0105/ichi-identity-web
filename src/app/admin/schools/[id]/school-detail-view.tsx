"use client";

import Link from "next/link";
import { Users, UsersRound, GraduationCap } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { StatCard } from "@/components/data-display/stat-card";
import { SCHOOL_STATUS_MAP } from "@/lib/status";
import { useSchool, useSchoolOrgUnitStatus } from "@/features/schools/hooks";
import { useClasses } from "@/features/classes/hooks";
import { OrgUnitStatusCard } from "@/features/integrations/google-workspace/components/org-unit-status-card";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { isApiError, toUserMessage } from "@/services/api/api-error";
import type { SchoolClass } from "@/types/class";

const classColumns: DataTableColumn<SchoolClass>[] = [
  { key: "name", header: "Lớp", render: (c) => c.name },
  { key: "grade", header: "Khối", render: (c) => c.grade },
  { key: "studentCount", header: "Học sinh", render: (c) => c.studentCount },
];

export function SchoolDetailView({ schoolId }: { schoolId: string }) {
  const school = useSchool(schoolId);
  const classes = useClasses({ schoolId });
  const orgUnitStatus = useSchoolOrgUnitStatus(schoolId);

  if (school.isLoading) return <SkeletonCard />;

  if (school.isError) {
    if (isApiError(school.error) && school.error.status === 404) {
      return <NotFoundState title="Không tìm thấy trường" backHref="/admin/schools" />;
    }
    return <ErrorState description={toUserMessage(school.error)} onRetry={school.refetch} />;
  }

  const data = school.data!;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.name}
        description={data.address}
        breadcrumb={[{ label: "Trường học", href: "/admin/schools" }, { label: data.name }]}
        actions={<StatusBadge map={SCHOOL_STATUS_MAP} status={data.status} />}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Học sinh" value={data.studentCount} icon={Users} />
        <StatCard label="Giáo viên" value={data.teacherCount} icon={UsersRound} />
        <StatCard label="Lớp học" value={data.classCount} icon={GraduationCap} />
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Lớp học</h2>
          <Link href={`/admin/classes?schoolId=${schoolId}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>
        <DataTable columns={classColumns} data={classes.data ?? []} rowKey={(c) => c.id} isLoading={classes.isLoading} emptyTitle="Chưa có lớp học" />
      </section>

      <OrgUnitStatusCard query={orgUnitStatus} />
    </div>
  );
}
