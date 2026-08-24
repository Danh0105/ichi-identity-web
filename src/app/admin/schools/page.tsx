"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { SCHOOL_STATUS_MAP } from "@/lib/status";
import { useSchools, useCreateSchool, useUpdateSchool } from "@/features/schools/hooks";
import { SchoolFormModal } from "@/features/schools/school-form";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/feedback/toast-provider";
import { canManageSchools } from "@/lib/permissions";
import { toUserMessage } from "@/services/api/api-error";
import type { School, SchoolFormValues, SchoolUpdateValues } from "@/types/school";

export default function AdminSchoolsPage() {
  const { user } = useCurrentUser();
  const canManage = canManageSchools(user?.roles);
  const schools = useSchools();
  const createSchool = useCreateSchool();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<School | undefined>(undefined);
  const updateSchool = useUpdateSchool(editing?.id ?? "");
  const { showToast } = useToast();

  const visibleSchools = canManage ? schools.data : (schools.data ?? []).filter((s) => user?.schools.some((us) => us.id === s.id));

  const columns: DataTableColumn<School>[] = [
    { key: "code", header: "Mã", render: (s) => s.code },
    {
      key: "name",
      header: "Tên trường",
      render: (s) => (
        <Link href={`/admin/schools/${s.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
          {s.name}
        </Link>
      ),
    },
    { key: "studentCount", header: "Học sinh", render: (s) => s.studentCount },
    { key: "teacherCount", header: "Giáo viên", render: (s) => s.teacherCount },
    { key: "classCount", header: "Lớp học", render: (s) => s.classCount },
    { key: "status", header: "Trạng thái", render: (s) => <StatusBadge map={SCHOOL_STATUS_MAP} status={s.status} /> },
    ...(canManage
      ? [
          {
            key: "action",
            header: "",
            render: (s: School) => (
              <button
                type="button"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                onClick={() => {
                  setEditing(s);
                  setFormOpen(true);
                }}
              >
                Chỉnh sửa
              </button>
            ),
          } satisfies DataTableColumn<School>,
        ]
      : []),
  ];

  async function handleSubmit(values: SchoolFormValues | SchoolUpdateValues) {
    try {
      if (editing) {
        await updateSchool.mutateAsync(values as SchoolUpdateValues);
      } else {
        await createSchool.mutateAsync(values);
      }
      showToast(editing ? "Cập nhật trường thành công" : "Tạo trường thành công", "success");
      setFormOpen(false);
      setEditing(undefined);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Trường học"
        description="Quản lý danh sách trường trong hệ thống ICHI SKILL."
        actions={
          canManage && (
            <Button
              onClick={() => {
                setEditing(undefined);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Thêm trường
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={visibleSchools ?? []}
        rowKey={(s) => s.id}
        isLoading={schools.isLoading}
        emptyTitle="Chưa có trường học"
      />

      <SchoolFormModal
        open={formOpen}
        school={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={createSchool.isPending || updateSchool.isPending}
      />
    </div>
  );
}
