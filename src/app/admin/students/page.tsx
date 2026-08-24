"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { useQueryParams } from "@/hooks/use-query-params";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSchools } from "@/features/schools/hooks";
import { useClasses } from "@/features/classes/hooks";
import { useStudents, useCreateStudent } from "@/features/students/hooks";
import { StudentFormModal } from "@/features/students/student-form";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/feedback/toast-provider";
import { isIchiAdmin } from "@/lib/permissions";
import { toUserMessage } from "@/services/api/api-error";
import type { Student, StudentFormValues } from "@/types/student";
import type { AccountStatus } from "@/types/user";
import type { GoogleWorkspaceIdentityStatus } from "@/types/google-workspace";

const STATUS_OPTIONS: { value: AccountStatus; label: string }[] = [
  { value: "ACTIVE", label: "Đang hoạt động" },
  { value: "LOCKED", label: "Đã khóa" },
  { value: "SUSPENDED", label: "Tạm ngưng" },
  { value: "PROVISIONING", label: "Đang khởi tạo" },
  { value: "FAILED", label: "Khởi tạo thất bại" },
];

const GOOGLE_STATUS_OPTIONS: { value: GoogleWorkspaceIdentityStatus; label: string }[] = [
  { value: "PENDING", label: "Đang chờ" },
  { value: "PROVISIONING", label: "Đang cấp phát" },
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "SUSPENDED", label: "Đã tạm khóa" },
  { value: "FAILED", label: "Thất bại" },
  { value: "DEPROVISIONED", label: "Đã hủy" },
];

export default function AdminStudentsPage() {
  const { user } = useCurrentUser();
  const isAdmin = isIchiAdmin(user?.roles);
  const lockedSchoolId = !isAdmin ? user?.schools[0]?.id : undefined;

  const [params, setParams] = useQueryParams({
    page: "1",
    search: "",
    schoolId: "",
    classId: "",
    status: "",
    googleStatus: "",
  });
  const [searchInput, setSearchInput] = useState(params.search);
  const debouncedSearch = useDebouncedValue(searchInput);

  useEffect(() => {
    setParams({ search: debouncedSearch, page: "1" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const schools = useSchools();
  const effectiveSchoolId = lockedSchoolId ?? params.schoolId;
  const classes = useClasses({ schoolId: effectiveSchoolId || undefined });

  const students = useStudents({
    search: params.search || undefined,
    schoolId: effectiveSchoolId || undefined,
    classId: params.classId || undefined,
    status: (params.status || undefined) as AccountStatus | undefined,
    googleStatus: (params.googleStatus || undefined) as GoogleWorkspaceIdentityStatus | undefined,
    page: Number(params.page),
    limit: 10,
  });

  const createStudent = useCreateStudent();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);

  const columns: DataTableColumn<Student>[] = [
    { key: "studentCode", header: "Mã", render: (s) => s.studentCode },
    {
      key: "displayName",
      header: "Họ tên",
      render: (s) => (
        <Link href={`/admin/students/${s.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
          {s.displayName}
        </Link>
      ),
    },
    { key: "username", header: "Username", render: (s) => s.username },
    { key: "schoolName", header: "Trường", render: (s) => s.schoolName },
    { key: "className", header: "Lớp", render: (s) => s.className },
    { key: "status", header: "Trạng thái", render: (s) => <StatusBadge map={ACCOUNT_STATUS_MAP} status={s.status} /> },
    {
      key: "action",
      header: "",
      render: (s) => (
        <Link href={`/admin/students/${s.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
          Xem
        </Link>
      ),
    },
  ];

  async function handleCreate(values: StudentFormValues) {
    try {
      await createStudent.mutateAsync(values);
      showToast("Tạo học sinh thành công", "success");
      setFormOpen(false);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Học sinh"
        description="Quản lý danh sách học sinh trong hệ thống."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="size-4" />
            Thêm học sinh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <SearchInput
          value={searchInput}
          onChange={setSearchInput}
          placeholder="Tìm theo tên, mã học sinh, username..."
          className="sm:max-w-xs"
        />
        {isAdmin && (
          <Select
            value={params.schoolId}
            onChange={(e) => setParams({ schoolId: e.target.value, classId: "", page: "1" })}
            options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Tất cả trường"
            className="sm:max-w-[200px]"
          />
        )}
        <Select
          value={params.classId}
          onChange={(e) => setParams({ classId: e.target.value, page: "1" })}
          options={(classes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Tất cả lớp"
          className="sm:max-w-[180px]"
        />
        <Select
          value={params.status}
          onChange={(e) => setParams({ status: e.target.value, page: "1" })}
          options={STATUS_OPTIONS}
          placeholder="Tất cả trạng thái"
          className="sm:max-w-[200px]"
        />
        <Select
          value={params.googleStatus}
          onChange={(e) => setParams({ googleStatus: e.target.value, page: "1" })}
          options={GOOGLE_STATUS_OPTIONS}
          placeholder="Tất cả trạng thái Google Workspace"
          className="sm:max-w-[240px]"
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
        <Pagination page={students.data.page} totalPages={students.data.totalPages} onPageChange={(page) => setParams({ page: String(page) })} />
      )}

      <StudentFormModal
        open={formOpen}
        lockedSchoolId={lockedSchoolId}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={createStudent.isPending}
      />
    </div>
  );
}
