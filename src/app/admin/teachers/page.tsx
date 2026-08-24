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
import { useTeachers, useCreateTeacher } from "@/features/teachers/hooks";
import { TeacherFormModal } from "@/features/teachers/teacher-form";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/feedback/toast-provider";
import { isIchiAdmin } from "@/lib/permissions";
import { toUserMessage } from "@/services/api/api-error";
import type { Teacher, TeacherFormValues } from "@/types/teacher";

export default function AdminTeachersPage() {
  const { user } = useCurrentUser();
  const isAdmin = isIchiAdmin(user?.roles);
  const lockedSchoolId = !isAdmin ? user?.schools[0]?.id : undefined;

  const [params, setParams] = useQueryParams({ page: "1", search: "", schoolId: "" });
  const [searchInput, setSearchInput] = useState(params.search);
  const debouncedSearch = useDebouncedValue(searchInput);

  useEffect(() => {
    setParams({ search: debouncedSearch, page: "1" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const schools = useSchools();
  const effectiveSchoolId = lockedSchoolId ?? params.schoolId;

  const teachers = useTeachers({
    search: params.search || undefined,
    schoolId: effectiveSchoolId || undefined,
    page: Number(params.page),
    limit: 10,
  });

  const createTeacher = useCreateTeacher();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);

  const columns: DataTableColumn<Teacher>[] = [
    { key: "teacherCode", header: "Mã", render: (t) => t.teacherCode },
    {
      key: "displayName",
      header: "Họ tên",
      render: (t) => (
        <Link href={`/admin/teachers/${t.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
          {t.displayName}
        </Link>
      ),
    },
    { key: "schoolName", header: "Trường", render: (t) => t.schoolName },
    { key: "classes", header: "Lớp phụ trách", render: (t) => t.classes.map((c) => c.name).join(", ") || "—" },
    { key: "status", header: "Trạng thái", render: (t) => <StatusBadge map={ACCOUNT_STATUS_MAP} status={t.status} /> },
    {
      key: "action",
      header: "",
      render: (t) => (
        <Link href={`/admin/teachers/${t.id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
          Xem
        </Link>
      ),
    },
  ];

  async function handleCreate(values: TeacherFormValues) {
    try {
      await createTeacher.mutateAsync(values);
      showToast("Tạo giáo viên thành công", "success");
      setFormOpen(false);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Giáo viên"
        description="Quản lý danh sách giáo viên."
        actions={
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="size-4" />
            Thêm giáo viên
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={searchInput} onChange={setSearchInput} placeholder="Tìm theo tên, mã giáo viên..." className="sm:max-w-xs" />
        {isAdmin && (
          <Select
            value={params.schoolId}
            onChange={(e) => setParams({ schoolId: e.target.value, page: "1" })}
            options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Tất cả trường"
            className="sm:max-w-[220px]"
          />
        )}
      </div>

      <DataTable
        columns={columns}
        data={teachers.data?.items ?? []}
        rowKey={(t) => t.id}
        isLoading={teachers.isLoading}
        emptyTitle="Không tìm thấy giáo viên"
      />

      {teachers.data && (
        <Pagination page={teachers.data.page} totalPages={teachers.data.totalPages} onPageChange={(page) => setParams({ page: String(page) })} />
      )}

      <TeacherFormModal
        open={formOpen}
        lockedSchoolId={lockedSchoolId}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        isSubmitting={createTeacher.isPending}
      />
    </div>
  );
}
