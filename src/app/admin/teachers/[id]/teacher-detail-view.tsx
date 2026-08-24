"use client";

import { useState } from "react";
import { Lock, Unlock, Pencil } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { formatDate } from "@/lib/date";
import { useTeacher, useUpdateTeacher, useSetTeacherLocked } from "@/features/teachers/hooks";
import { TeacherFormModal } from "@/features/teachers/teacher-form";
import { SsoReadiness } from "@/features/applications/components/sso-readiness";
import { useToast } from "@/components/feedback/toast-provider";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { isApiError, toUserMessage } from "@/services/api/api-error";
import type { TeacherFormValues } from "@/types/teacher";

export function TeacherDetailView({ teacherId }: { teacherId: string }) {
  const teacher = useTeacher(teacherId);
  const updateTeacher = useUpdateTeacher(teacherId);
  const setLocked = useSetTeacherLocked(teacherId);
  const { showToast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);

  if (teacher.isLoading) return <SkeletonCard />;

  if (teacher.isError) {
    if (isApiError(teacher.error) && teacher.error.status === 404) {
      return <NotFoundState title="Không tìm thấy giáo viên" backHref="/admin/teachers" />;
    }
    return <ErrorState description={toUserMessage(teacher.error)} onRetry={teacher.refetch} />;
  }

  const data = teacher.data!;
  const isLocked = data.status === "LOCKED";

  async function handleEdit(values: TeacherFormValues) {
    try {
      await updateTeacher.mutateAsync(values);
      showToast("Cập nhật thông tin thành công", "success");
      setEditOpen(false);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleToggleLock() {
    try {
      await setLocked.mutateAsync(!isLocked);
      showToast(isLocked ? "Mở khóa tài khoản thành công" : "Khóa tài khoản thành công", "success");
      setConfirmLockOpen(false);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.displayName}
        breadcrumb={[{ label: "Giáo viên", href: "/admin/teachers" }, { label: data.displayName }]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              Chỉnh sửa
            </Button>
            <Button variant={isLocked ? "primary" : "danger"} onClick={() => setConfirmLockOpen(true)}>
              {isLocked ? <Unlock className="size-4" /> : <Lock className="size-4" />}
              {isLocked ? "Mở khóa" : "Khóa tài khoản"}
            </Button>
          </div>
        }
      />

      <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-4">
          <Avatar name={data.displayName} size="lg" />
          <div>
            <p className="text-base font-semibold text-slate-900">{data.displayName}</p>
            <p className="text-sm text-slate-500">{data.teacherCode}</p>
          </div>
          <StatusBadge map={ACCOUNT_STATUS_MAP} status={data.status} className="ml-auto" />
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Username</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.username}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">SĐT</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Email</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Trạng thái SSO</dt>
            <dd className="mt-1 flex justify-start sm:justify-end"><SsoReadiness email={data.email} /></dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Trường</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.schoolName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Ngày tạo</dt>
            <dd className="mt-1 text-sm text-slate-800">{formatDate(data.createdAt)}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Lớp phụ trách</dt>
            <dd className="mt-1 text-sm text-slate-800">{data.classes.map((c) => c.name).join(", ") || "—"}</dd>
          </div>
        </dl>
      </div>

      <TeacherFormModal
        open={editOpen}
        teacher={data}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEdit}
        isSubmitting={updateTeacher.isPending}
      />

      <ConfirmDialog
        open={confirmLockOpen}
        title={isLocked ? "Mở khóa tài khoản" : "Khóa tài khoản"}
        description={
          isLocked
            ? `Bạn có chắc muốn mở khóa tài khoản ${data.teacherCode}?`
            : `Bạn có chắc muốn khóa tài khoản ${data.teacherCode}?`
        }
        destructive={!isLocked}
        confirmLabel={isLocked ? "Mở khóa" : "Khóa tài khoản"}
        loading={setLocked.isPending}
        onConfirm={handleToggleLock}
        onCancel={() => setConfirmLockOpen(false)}
      />
    </div>
  );
}
