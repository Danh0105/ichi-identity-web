"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { StatusBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { useQueryParams } from "@/hooks/use-query-params";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useMyClasses } from "@/features/classes/hooks";
import { useStudents } from "@/features/students/hooks";
import type { Student } from "@/types/student";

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
  { key: "className", header: "Lớp", render: (s) => s.className },
  { key: "status", header: "Trạng thái", render: (s) => <StatusBadge map={ACCOUNT_STATUS_MAP} status={s.status} /> },
  {
    key: "progress",
    header: "Tiến độ",
    render: (s) => (
      <div className="w-28">
        <ProgressBar value={s.progress ?? 0} showLabel />
      </div>
    ),
  },
];

export default function TeacherStudentsPage() {
  const [params, setParams] = useQueryParams({ page: "1", search: "", classId: "" });
  const [searchInput, setSearchInput] = useState(params.search);
  const debouncedSearch = useDebouncedValue(searchInput);
  const classes = useMyClasses();

  useEffect(() => {
    setParams({ search: debouncedSearch, page: "1" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const students = useStudents({
    search: params.search || undefined,
    classId: params.classId || undefined,
    page: Number(params.page),
    limit: 10,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Học sinh" description="Học sinh thuộc các lớp bạn phụ trách." />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Tìm theo tên, mã học sinh..." className="sm:max-w-xs" />
        <Select
          value={params.classId}
          onChange={(e) => setParams({ classId: e.target.value, page: "1" })}
          options={(classes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Tất cả lớp"
          className="sm:max-w-[200px]"
        />
      </div>

      <DataTable
        columns={columns}
        data={students.data?.items ?? []}
        rowKey={(s) => s.id}
        isLoading={students.isLoading}
        emptyTitle="Không tìm thấy học sinh"
      />

      {students.data && (
        <Pagination
          page={students.data.page}
          totalPages={students.data.totalPages}
          onPageChange={(page) => setParams({ page: String(page) })}
        />
      )}
    </div>
  );
}
