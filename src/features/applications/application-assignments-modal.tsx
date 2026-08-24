"use client";

import { type FormEvent, useState } from "react";
import { CheckCircle2, ShieldCheck, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Modal } from "@/components/ui/modal";
import { Select, type SelectOption } from "@/components/ui/select";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/feedback/skeleton";
import { useToast } from "@/components/feedback/toast-provider";
import { useClasses } from "@/features/classes/hooks";
import { useCourses } from "@/features/courses/hooks";
import { useSchools } from "@/features/schools/hooks";
import { useStudents } from "@/features/students/hooks";
import {
  useApplicationAssignments,
  useCreateApplicationAssignment,
  useDeleteApplicationAssignment,
} from "@/features/applications/hooks";
import { toUserMessage } from "@/services/api/api-error";
import type {
  Application,
  ApplicationAssignment,
  ApplicationAssignmentTargetType,
  CreateApplicationAssignmentInput,
} from "@/types/application";

const TARGET_TYPE_META: Record<
  ApplicationAssignmentTargetType,
  { label: string; targetLabel: string; placeholder: string }
> = {
  USER: { label: "Học sinh", targetLabel: "Học sinh được cấp", placeholder: "Chọn học sinh" },
  CLASS: { label: "Lớp", targetLabel: "Lớp được cấp", placeholder: "Chọn lớp" },
  SCHOOL: { label: "Trường", targetLabel: "Trường được cấp", placeholder: "Chọn trường" },
  COURSE: { label: "Khóa học", targetLabel: "Khóa học được cấp", placeholder: "Chọn khóa học" },
};

const TARGET_TYPE_OPTIONS = (Object.keys(TARGET_TYPE_META) as ApplicationAssignmentTargetType[]).map(
  (type) => ({ value: type, label: TARGET_TYPE_META[type].label }),
);

export function buildApplicationAssignmentInput(
  targetType: ApplicationAssignmentTargetType,
  targetId: string,
): CreateApplicationAssignmentInput {
  switch (targetType) {
    case "USER":
      return { targetType, userId: targetId };
    case "CLASS":
      return { targetType, classId: targetId };
    case "SCHOOL":
      return { targetType, schoolId: targetId };
    case "COURSE":
      return { targetType, courseId: targetId };
  }
}

function assignmentTargetId(assignment: ApplicationAssignment): string {
  switch (assignment.targetType) {
    case "USER":
      return assignment.userId ?? assignment.user?.id ?? assignment.student?.id ?? assignment.targetId ?? "";
    case "CLASS":
      return assignment.classId ?? assignment.class?.id ?? assignment.targetId ?? "";
    case "SCHOOL":
      return assignment.schoolId ?? assignment.school?.id ?? assignment.targetId ?? "";
    case "COURSE":
      return assignment.courseId ?? assignment.course?.id ?? assignment.targetId ?? "";
  }
}

function embeddedTargetLabel(assignment: ApplicationAssignment): string | undefined {
  if (assignment.targetName) return assignment.targetName;

  const reference = assignment.targetType === "USER"
    ? (assignment.user ?? assignment.student)
    : assignment.targetType === "CLASS"
      ? assignment.class
      : assignment.targetType === "SCHOOL"
        ? assignment.school
        : assignment.course;
  if (!reference) return undefined;

  const name = reference.displayName ?? reference.name;
  const code = reference.studentCode ?? reference.code;
  if (name && code) return `${name} (${code})`;
  return name ?? code;
}

export function ApplicationAssignmentsModal({
  open,
  application,
  afterCreate = false,
  onClose,
}: {
  open: boolean;
  application: Application;
  afterCreate?: boolean;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const [targetType, setTargetType] = useState<ApplicationAssignmentTargetType>("USER");
  const [targetId, setTargetId] = useState("");
  const [hasAssignedInSession, setHasAssignedInSession] = useState(false);
  const [assignmentToRevoke, setAssignmentToRevoke] = useState<ApplicationAssignment | null>(null);

  const assignments = useApplicationAssignments(application.id, { enabled: open });
  const createAssignment = useCreateApplicationAssignment(application.id);
  const deleteAssignment = useDeleteApplicationAssignment(application.id);
  const students = useStudents({ status: "ACTIVE", page: 1, limit: 100 }, { enabled: open });
  const classes = useClasses({}, { enabled: open });
  const schools = useSchools({ enabled: open });
  const courses = useCourses({ enabled: open });

  const optionsByType: Record<ApplicationAssignmentTargetType, SelectOption[]> = {
    USER: (students.data?.items ?? []).map((student) => ({
      value: student.id,
      label: `${student.displayName} (${student.studentCode ?? student.username})`,
    })),
    CLASS: (classes.data ?? []).map((klass) => ({ value: klass.id, label: `${klass.name} (${klass.code})` })),
    SCHOOL: (schools.data ?? []).map((school) => ({ value: school.id, label: `${school.name} (${school.code})` })),
    COURSE: (courses.data ?? []).map((course) => ({ value: course.id, label: course.title })),
  };

  const targetQueryState = {
    USER: students,
    CLASS: classes,
    SCHOOL: schools,
    COURSE: courses,
  }[targetType];
  const targetOptions = optionsByType[targetType];
  const targetMeta = TARGET_TYPE_META[targetType];

  function resolveAssignmentLabel(assignment: ApplicationAssignment): string {
    const embeddedLabel = embeddedTargetLabel(assignment);
    if (embeddedLabel) return embeddedLabel;

    const id = assignmentTargetId(assignment);
    return optionsByType[assignment.targetType].find((option) => option.value === id)?.label ?? id ?? "Không xác định";
  }

  function handleClose() {
    if (createAssignment.isPending || deleteAssignment.isPending) return;

    const hasAssignments = hasAssignedInSession || (assignments.data?.length ?? 0) > 0;
    if (afterCreate && !hasAssignments) {
      showToast("Ứng dụng đã được thêm nhưng chưa được cấp cho học sinh, lớp hoặc trường nào.", "info");
    }
    onClose();
  }

  async function handleAssign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!targetId || createAssignment.isPending) return;

    try {
      await createAssignment.mutateAsync(buildApplicationAssignmentInput(targetType, targetId));
      setHasAssignedInSession(true);
      setTargetId("");
      showToast("Đã cấp quyền sử dụng thành công", "success");
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleRevoke() {
    if (!assignmentToRevoke || deleteAssignment.isPending) return;

    try {
      await deleteAssignment.mutateAsync(assignmentToRevoke.id);
      setAssignmentToRevoke(null);
      showToast("Đã thu hồi quyền sử dụng", "success");
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  const assignmentRows = assignments.data ?? [];
  const isMutationPending = createAssignment.isPending || deleteAssignment.isPending;

  return (
    <>
      <Modal
        open={open}
        onClose={handleClose}
        title={`Quản lý quyền — ${application.name}`}
        description="Cấp ứng dụng cho học sinh trực tiếp hoặc thông qua lớp, trường, khóa học."
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={handleClose} disabled={isMutationPending}>
              {afterCreate ? (hasAssignedInSession ? "Hoàn tất" : "Bỏ qua") : "Đóng"}
            </Button>
            <Button
              form="application-assignment-form"
              type="submit"
              loading={createAssignment.isPending}
              disabled={!targetId || targetQueryState.isLoading || targetQueryState.isError || deleteAssignment.isPending}
            >
              Cấp quyền
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-5">
          {afterCreate && (
            <div role="status" className="flex gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-800">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Đã thêm ứng dụng vào danh mục</p>
                <p className="mt-0.5 text-sm">Tiếp tục chọn phạm vi để ứng dụng xuất hiện với đúng học sinh.</p>
              </div>
            </div>
          )}

          <form id="application-assignment-form" className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleAssign}>
            <Select
              label="Phạm vi cấp quyền"
              value={targetType}
              onChange={(event) => {
                setTargetType(event.target.value as ApplicationAssignmentTargetType);
                setTargetId("");
              }}
              options={TARGET_TYPE_OPTIONS}
              disabled={isMutationPending}
            />
            <Select
              label={targetMeta.targetLabel}
              value={targetId}
              onChange={(event) => setTargetId(event.target.value)}
              options={targetOptions}
              placeholder={targetQueryState.isLoading ? "Đang tải dữ liệu..." : targetMeta.placeholder}
              disabled={targetQueryState.isLoading || targetQueryState.isError || isMutationPending}
            />
          </form>

          {targetQueryState.isError && (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              <span>{toUserMessage(targetQueryState.error)}</span>
              <button type="button" className="shrink-0 font-medium underline" onClick={() => targetQueryState.refetch()}>
                Thử lại
              </button>
            </div>
          )}

          {!targetQueryState.isLoading && !targetQueryState.isError && targetOptions.length === 0 && (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
              Không có {targetMeta.label.toLowerCase()} khả dụng để cấp quyền.
            </p>
          )}

          <div className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center gap-2">
              <ShieldCheck className="size-4 text-slate-500" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900">Quyền đã cấp</h3>
            </div>

            {assignments.isLoading && (
              <div aria-label="Đang tải quyền sử dụng" className="flex flex-col gap-2">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-14 w-full" />
                ))}
              </div>
            )}

            {assignments.isError && (
              <ErrorState
                title="Không thể tải danh sách quyền"
                description={toUserMessage(assignments.error)}
                onRetry={assignments.refetch}
                className="py-8"
              />
            )}

            {!assignments.isLoading && !assignments.isError && assignmentRows.length === 0 && (
              <EmptyState
                icon={ShieldCheck}
                title="Chưa cấp quyền sử dụng"
                description="Ứng dụng chưa được cấp cho học sinh, lớp, trường hoặc khóa học nào."
                className="py-8"
              />
            )}

            {!assignments.isLoading && !assignments.isError && assignmentRows.length > 0 && (
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {assignmentRows.map((assignment) => {
                  const label = resolveAssignmentLabel(assignment);
                  return (
                    <div key={assignment.id} className="flex items-center gap-3 px-3 py-3">
                      <div className="min-w-0 flex-1">
                        <Badge>{TARGET_TYPE_META[assignment.targetType].label}</Badge>
                        <p className="mt-1.5 truncate text-sm font-medium text-slate-800">{label}</p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Thu hồi quyền của ${label}`}
                        title="Thu hồi quyền"
                        onClick={() => setAssignmentToRevoke(assignment)}
                        disabled={isMutationPending}
                      >
                        <Trash2 className="size-4 text-rose-600" aria-hidden="true" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!assignmentToRevoke}
        title="Thu hồi quyền sử dụng?"
        description={
          assignmentToRevoke
            ? `${resolveAssignmentLabel(assignmentToRevoke)} sẽ không còn được cấp ứng dụng ${application.name}.`
            : undefined
        }
        confirmLabel="Thu hồi"
        destructive
        loading={deleteAssignment.isPending}
        onConfirm={handleRevoke}
        onCancel={() => {
          if (!deleteAssignment.isPending) setAssignmentToRevoke(null);
        }}
      />
    </>
  );
}
