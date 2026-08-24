"use client";

import { useState } from "react";
import { Plus, Grid2x2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { ErrorState } from "@/components/feedback/error-state";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { APPLICATION_STATUS_MAP, INTEGRATION_TYPE_LABEL } from "@/lib/status";
import { useApplications, useCreateApplication, useUpdateApplication } from "@/features/applications/hooks";
import { ApplicationFormModal } from "@/features/applications/application-form";
import { ApplicationAssignmentsModal } from "@/features/applications/application-assignments-modal";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useToast } from "@/components/feedback/toast-provider";
import { canManageApplications } from "@/lib/permissions";
import { toUserMessage } from "@/services/api/api-error";
import type { Application, ApplicationFormValues } from "@/types/application";

export default function AdminApplicationsPage() {
  const { user } = useCurrentUser();
  const canManage = canManageApplications(user?.roles);
  const applications = useApplications();
  const createApplication = useCreateApplication();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Application | undefined>(undefined);
  const [assignmentApplication, setAssignmentApplication] = useState<Application | undefined>(undefined);
  const [assignmentAfterCreate, setAssignmentAfterCreate] = useState(false);
  const updateApplication = useUpdateApplication(editing?.id ?? "");

  const columns: DataTableColumn<Application>[] = [
    {
      key: "logo",
      header: "",
      render: () => (
        <span className="flex size-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
          <Grid2x2 className="size-4.5" />
        </span>
      ),
      className: "w-12",
    },
    { key: "name", header: "Tên ứng dụng", render: (a) => <span className="font-medium text-slate-900">{a.name}</span> },
    { key: "code", header: "Mã", render: (a) => a.code },
    { key: "integrationType", header: "Loại tích hợp", render: (a) => <Badge tone="info">{INTEGRATION_TYPE_LABEL[a.integrationType]}</Badge> },
    { key: "status", header: "Trạng thái", render: (a) => <StatusBadge map={APPLICATION_STATUS_MAP} status={a.status} /> },
    ...(canManage
      ? [
          {
            key: "action",
            header: "",
            render: (a: Application) => (
              <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  onClick={() => {
                    setAssignmentApplication(a);
                    setAssignmentAfterCreate(false);
                  }}
                >
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Quản lý quyền
                </button>
                <button
                  type="button"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
                  onClick={() => {
                    setEditing(a);
                    setFormOpen(true);
                  }}
                >
                  Chỉnh sửa
                </button>
              </div>
            ),
          } satisfies DataTableColumn<Application>,
        ]
      : []),
  ];

  async function handleSubmit(values: ApplicationFormValues) {
    try {
      if (editing) {
        await updateApplication.mutateAsync(values);
        showToast("Cập nhật ứng dụng thành công", "success");
      } else {
        const createdApplication = await createApplication.mutateAsync(values);
        showToast("Đã thêm ứng dụng vào danh mục", "success");
        setAssignmentApplication(createdApplication);
        setAssignmentAfterCreate(true);
      }
      setFormOpen(false);
      setEditing(undefined);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Ứng dụng"
        description="Quản lý các ứng dụng học tập tích hợp với ICHI SKILL."
        actions={
          canManage && (
            <Button
              onClick={() => {
                setEditing(undefined);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" />
              Thêm ứng dụng
            </Button>
          )
        }
      />

      {applications.isError ? (
        <ErrorState description={toUserMessage(applications.error)} onRetry={applications.refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={applications.data ?? []}
          rowKey={(a) => a.id}
          isLoading={applications.isLoading}
          emptyTitle="Chưa có ứng dụng"
        />
      )}

      <ApplicationFormModal
        open={formOpen}
        application={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={createApplication.isPending || updateApplication.isPending}
      />

      {assignmentApplication && (
        <ApplicationAssignmentsModal
          key={assignmentApplication.id}
          open
          application={assignmentApplication}
          afterCreate={assignmentAfterCreate}
          onClose={() => {
            setAssignmentApplication(undefined);
            setAssignmentAfterCreate(false);
          }}
        />
      )}
    </div>
  );
}
