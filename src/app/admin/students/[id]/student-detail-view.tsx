"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Unlock, KeyRound, ArrowLeftRight, School as SchoolIcon, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { PageHeader } from "@/components/ui/page-header";
import { Dropdown } from "@/components/ui/dropdown";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ACCOUNT_STATUS_MAP } from "@/lib/status";
import { formatDate, formatDateTime } from "@/lib/date";
import {
  useStudent,
  useStudentHistory,
  useUpdateStudent,
  useSetStudentLocked,
  useChangeStudentClass,
  useChangeStudentSchool,
  useDeleteStudent,
} from "@/features/students/hooks";
import { StudentFormModal } from "@/features/students/student-form";
import { ChangeClassModal } from "@/features/students/change-class-modal";
import { ChangeSchoolModal } from "@/features/students/change-school-modal";
import { ResetPasswordModal } from "@/features/students/reset-password-modal";
import { RetryProvisioningModal } from "@/features/students/retry-provisioning-modal";
import { SsoReadiness } from "@/features/applications/components/sso-readiness";
import { GoogleWorkspaceSection } from "@/features/students/components/google-workspace-section";
import { CredentialsRevealCard } from "@/features/account/components/credentials-reveal-card";
import { useStudentCredentials } from "@/features/students/hooks";
import { useToast } from "@/components/feedback/toast-provider";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { isApiError, toUserMessage } from "@/services/api/api-error";
import type { StudentFormValues } from "@/types/student";

type ModalKind = "edit" | "changeClass" | "changeSchool" | "resetPassword" | "toggleLock" | "retryProvisioning" | "delete" | null;

export function StudentDetailView({ studentId }: { studentId: string }) {
  const router = useRouter();
  const student = useStudent(studentId);
  const history = useStudentHistory(studentId);
  const updateStudent = useUpdateStudent(studentId);
  const setLocked = useSetStudentLocked(studentId);
  const changeClass = useChangeStudentClass(studentId);
  const changeSchool = useChangeStudentSchool(studentId);
  const deleteStudent = useDeleteStudent(studentId);
  const credentials = useStudentCredentials(studentId);
  const { showToast } = useToast();
  const [modal, setModal] = useState<ModalKind>(null);

  if (student.isLoading) return <SkeletonCard />;

  if (student.isError) {
    if (isApiError(student.error) && student.error.status === 404) {
      return <NotFoundState title="Không tìm thấy học sinh" backHref="/admin/students" />;
    }
    return <ErrorState description={toUserMessage(student.error)} onRetry={student.refetch} />;
  }

  const data = student.data!;
  const isLocked = data.status === "LOCKED";

  async function handleEdit(values: StudentFormValues) {
    try {
      await updateStudent.mutateAsync(values);
      showToast("Cập nhật thông tin thành công", "success");
      setModal(null);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleToggleLock() {
    try {
      await setLocked.mutateAsync(!isLocked);
      showToast(isLocked ? "Mở khóa tài khoản thành công" : "Khóa tài khoản thành công", "success");
      setModal(null);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleChangeClass(classId: string) {
    try {
      await changeClass.mutateAsync(classId);
      showToast("Chuyển lớp thành công", "success");
      setModal(null);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleChangeSchool(schoolId: string, classId: string) {
    try {
      await changeSchool.mutateAsync({ schoolId, classId });
      showToast("Chuyển trường thành công", "success");
      setModal(null);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleDelete() {
    try {
      await deleteStudent.mutateAsync();
      showToast("Đã xóa học sinh", "success");
      router.push("/admin/students");
    } catch (error) {
      showToast(toUserMessage(error), "error");
      setModal(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.displayName}
        breadcrumb={[{ label: "Học sinh", href: "/admin/students" }, { label: data.displayName }]}
        actions={
          <Dropdown
            trigger={
              <span className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">
                Thao tác
              </span>
            }
            items={[
              ...(data.status === "FAILED"
                ? [
                    {
                      label: "Thử lại tạo tài khoản",
                      icon: <RotateCcw className="size-4" />,
                      onSelect: () => setModal("retryProvisioning"),
                    },
                  ]
                : []),
              { label: "Chỉnh sửa", icon: <Pencil className="size-4" />, onSelect: () => setModal("edit") },
              { label: "Chuyển lớp", icon: <ArrowLeftRight className="size-4" />, onSelect: () => setModal("changeClass") },
              { label: "Chuyển trường", icon: <SchoolIcon className="size-4" />, onSelect: () => setModal("changeSchool") },
              { label: "Reset password", icon: <KeyRound className="size-4" />, onSelect: () => setModal("resetPassword") },
              {
                label: isLocked ? "Mở khóa tài khoản" : "Khóa tài khoản",
                icon: isLocked ? <Unlock className="size-4" /> : <Lock className="size-4" />,
                danger: !isLocked,
                onSelect: () => setModal("toggleLock"),
              },
              {
                label: "Xóa học sinh",
                icon: <Trash2 className="size-4" />,
                danger: true,
                onSelect: () => setModal("delete"),
              },
            ]}
          />
        }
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

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <section>
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">Thông tin</h3>
            <dl className="mt-2 flex flex-col gap-2 text-sm">
              <Row label="Ngày sinh" value={data.dateOfBirth ? formatDate(data.dateOfBirth) : "—"} />
              <Row label="Giới tính" value={data.gender === "MALE" ? "Nam" : data.gender === "FEMALE" ? "Nữ" : "Khác"} />
              <Row label="Phụ huynh" value={data.parentName ?? "—"} />
              <Row label="SĐT phụ huynh" value={data.parentPhone ?? "—"} />
            </dl>
          </section>

          <section>
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">Tài khoản</h3>
            <dl className="mt-2 flex flex-col gap-2 text-sm">
              <Row label="Username" value={data.username} />
              <Row label="Email" value={data.email ?? "—"} />
              <Row label="Trạng thái SSO" value={<SsoReadiness email={data.email} />} />
              <Row label="Ngày tạo" value={formatDate(data.createdAt)} />
            </dl>
          </section>

          <section>
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">Trường</h3>
            <dl className="mt-2 flex flex-col gap-2 text-sm">
              <Row label="Trường" value={data.schoolName} />
            </dl>
          </section>

          <section>
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">Lớp</h3>
            <dl className="mt-2 flex flex-col gap-2 text-sm">
              <Row label="Lớp" value={data.className} />
              <Row label="Bài học hiện tại" value={data.currentLesson ?? "—"} />
              <Row label="Tiến độ" value={`${data.progress ?? 0}%`} />
            </dl>
          </section>
        </div>
      </div>

      <GoogleWorkspaceSection studentId={studentId} />

      <CredentialsRevealCard title="Mật khẩu đã lưu" query={credentials} />

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-slate-900">Lịch sử</h2>
        {history.isLoading && <SkeletonCard />}
        {history.data && history.data.length === 0 && <EmptyState title="Chưa có lịch sử hoạt động" />}
        {history.data && history.data.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {history.data.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <span className="font-medium text-slate-800">{entry.action}</span>
                  {entry.detail && <span className="text-slate-500"> · {entry.detail}</span>}
                </div>
                <span className="shrink-0 text-xs text-slate-400">{formatDateTime(entry.time)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <StudentFormModal
        open={modal === "edit"}
        student={data}
        onClose={() => setModal(null)}
        onSubmit={handleEdit}
        isSubmitting={updateStudent.isPending}
      />

      {modal === "changeClass" && (
        <ChangeClassModal
          open
          student={data}
          onClose={() => setModal(null)}
          onSubmit={handleChangeClass}
          isSubmitting={changeClass.isPending}
        />
      )}

      {modal === "changeSchool" && (
        <ChangeSchoolModal
          open
          student={data}
          onClose={() => setModal(null)}
          onSubmit={handleChangeSchool}
          isSubmitting={changeSchool.isPending}
        />
      )}

      {modal === "resetPassword" && <ResetPasswordModal open student={data} onClose={() => setModal(null)} />}

      {modal === "retryProvisioning" && (
        <RetryProvisioningModal open student={data} onClose={() => setModal(null)} />
      )}

      <ConfirmDialog
        open={modal === "toggleLock"}
        title={isLocked ? "Mở khóa tài khoản" : "Khóa tài khoản"}
        description={
          isLocked
            ? `Bạn có chắc muốn mở khóa tài khoản ${data.studentCode}?`
            : `Bạn có chắc muốn khóa tài khoản ${data.studentCode}?`
        }
        destructive={!isLocked}
        confirmLabel={isLocked ? "Mở khóa" : "Khóa tài khoản"}
        loading={setLocked.isPending}
        onConfirm={handleToggleLock}
        onCancel={() => setModal(null)}
      />

      <ConfirmDialog
        open={modal === "delete"}
        title="Xóa học sinh"
        description={`Xóa vĩnh viễn ${data.displayName} (${data.studentCode})? Thao tác này xóa cả tài khoản Google Workspace và tài khoản đăng nhập ICHI (Keycloak) — không thể hoàn tác.`}
        destructive
        confirmLabel="Xóa vĩnh viễn"
        loading={deleteStudent.isPending}
        onConfirm={handleDelete}
        onCancel={() => setModal(null)}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}
