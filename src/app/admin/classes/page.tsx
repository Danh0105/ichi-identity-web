"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { CLASS_STATUS_MAP } from "@/lib/status";
import { useQueryParams } from "@/hooks/use-query-params";
import { useClasses, useCreateClass, useUpdateClass } from "@/features/classes/hooks";
import { useSchools } from "@/features/schools/hooks";
import { ClassFormModal } from "@/features/classes/class-form";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/feedback/toast-provider";
import { canManageClasses } from "@/lib/permissions";
import { toUserMessage } from "@/services/api/api-error";
import type { SchoolClass, ClassFormValues } from "@/types/class";

export default function AdminClassesPage() {
  const [params, setParams] = useQueryParams({ schoolId: "", academicYearId: "", grade: "" });
  const { user } = useCurrentUser();
  const canManage = canManageClasses(user?.roles);
  const schools = useSchools();
  const classes = useClasses(params);
  const createClass = useCreateClass();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolClass | undefined>(undefined);
  const updateClass = useUpdateClass(editing?.id ?? "");

  const columns: DataTableColumn<SchoolClass>[] = [
    {
      key: "name",
      header: "Lớp",
      render: (c) => (
        <Link href={`/teacher/classes/${c.id}`} className="font-medium text-indigo-600 hover:text-indigo-500">
          {c.name}
        </Link>
      ),
    },
    { key: "schoolName", header: "Trường", render: (c) => c.schoolName },
    { key: "grade", header: "Khối", render: (c) => c.grade },
    { key: "academicYear", header: "Năm học", render: (c) => c.academicYear },
    { key: "studentCount", header: "Học sinh", render: (c) => c.studentCount },
    { key: "status", header: "Trạng thái", render: (c) => <StatusBadge map={CLASS_STATUS_MAP} status={c.status} /> },
    ...(canManage
      ? [
          {
            key: "action",
            header: "",
            render: (c: SchoolClass) => (
              <button
                type="button"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                onClick={() => {
                  setEditing(c);
                  setFormOpen(true);
                }}
              >
                Chỉnh sửa
              </button>
            ),
          } satisfies DataTableColumn<SchoolClass>,
        ]
      : []),
  ];

  async function handleSubmit(values: ClassFormValues) {
    try {
      if (editing) {
        await updateClass.mutateAsync(values);
      } else {
        await createClass.mutateAsync(values);
      }
      showToast(editing ? "Cập nhật lớp thành công" : "Tạo lớp thành công", "success");
      setFormOpen(false);
      setEditing(undefined);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Lớp học"
        description="Quản lý lớp học theo trường và năm học."
        actions={
          canManage && (
            <Button
              onClick={() => {
                setEditing(undefined);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Thêm lớp
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <Select
          value={params.schoolId}
          onChange={(e) => setParams({ schoolId: e.target.value })}
          options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
          placeholder="Tất cả trường"
          className="sm:max-w-[220px]"
        />
        <Select
          value={params.grade}
          onChange={(e) => setParams({ grade: e.target.value })}
          options={[...new Set((classes.data ?? []).map((c) => String(c.grade)))].map((g) => ({ value: g, label: g }))}
          placeholder="Tất cả khối"
          className="sm:max-w-[160px]"
        />
      </div>

      <DataTable columns={columns} data={classes.data ?? []} rowKey={(c) => c.id} isLoading={classes.isLoading} emptyTitle="Chưa có lớp học" />

      <ClassFormModal
        open={formOpen}
        klass={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={createClass.isPending || updateClass.isPending}
      />
    </div>
  );
}
