"use client";

import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { useMyClasses } from "@/features/classes/hooks";
import type { SchoolClass } from "@/types/class";

const columns: DataTableColumn<SchoolClass>[] = [
  {
    key: "name",
    header: "Tên lớp",
    render: (klass) => (
      <Link href={`/teacher/classes/${klass.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
        {klass.name}
      </Link>
    ),
  },
  { key: "grade", header: "Khối", render: (klass) => klass.grade },
  { key: "academicYear", header: "Năm học", render: (klass) => klass.academicYear },
  { key: "studentCount", header: "Số học sinh", render: (klass) => klass.studentCount },
  {
    key: "progress",
    header: "Tiến độ",
    render: (klass) => (
      <div className="w-32">
        <ProgressBar value={klass.progress} showLabel />
      </div>
    ),
  },
];

export default function TeacherClassesPage() {
  const classes = useMyClasses();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Lớp học" description="Danh sách các lớp bạn đang phụ trách." />
      <DataTable
        columns={columns}
        data={classes.data ?? []}
        rowKey={(klass) => klass.id}
        isLoading={classes.isLoading}
        emptyTitle="Chưa có lớp học"
      />
    </div>
  );
}
