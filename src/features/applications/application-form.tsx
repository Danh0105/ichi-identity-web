"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TagInput } from "@/components/ui/tag-input";
import { Button } from "@/components/ui/button";
import { INTEGRATION_TYPE_LABEL } from "@/lib/status";
import {
  applicationFormSchema,
  INTEGRATION_TYPES,
  normalizeApplicationFormValues,
} from "./application-form.schema";
import type { Application, ApplicationFormValues } from "@/types/application";

export function ApplicationFormModal({
  open,
  onClose,
  application,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  application?: Application;
  onSubmit: (values: ApplicationFormValues) => void;
  isSubmitting?: boolean;
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    values: application
      ? {
          code: application.code,
          name: application.name,
          description: application.description ?? "",
          logoUrl: application.logoUrl ?? undefined,
          integrationType: application.integrationType,
          launchUrl: application.launchUrl ?? undefined,
          clientId: application.clientId ?? "",
          config: {
            launchMode: application.config?.launchMode ??
              (application.config?.spInitiatedLoginUrl ? "SP_INITIATED" : "IDP_INITIATED"),
            idpInitiatedSsoUrlName: application.config?.idpInitiatedSsoUrlName ?? "",
            spInitiatedLoginUrl: application.config?.spInitiatedLoginUrl ?? "",
            relayState: application.config?.relayState ?? "",
            requireEmail: application.config?.requireEmail ?? true,
            allowedEmailDomains: application.config?.allowedEmailDomains ?? [],
          },
          status: application.status,
        }
      : {
          code: "",
          name: "",
          description: "",
          logoUrl: "",
          integrationType: "EXTERNAL_LINK",
          launchUrl: "",
          clientId: "",
          config: {
            launchMode: "IDP_INITIATED",
            idpInitiatedSsoUrlName: "",
            spInitiatedLoginUrl: "",
            relayState: "",
            requireEmail: true,
            allowedEmailDomains: [],
          },
          status: "ACTIVE",
        },
  });

  const integrationType = useWatch({ control, name: "integrationType" });
  const samlLaunchMode = useWatch({ control, name: "config.launchMode" });

  function handleClose() {
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={application ? "Chỉnh sửa ứng dụng" : "Thêm ứng dụng"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button form="application-form" type="submit" loading={isSubmitting}>
            Lưu
          </Button>
        </>
      }
    >
      <form
        id="application-form"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        onSubmit={handleSubmit((values) => onSubmit(normalizeApplicationFormValues(values)))}
      >
        <Input label="Tên ứng dụng" {...register("name")} error={errors.name?.message} />
        <Input label="Mã ứng dụng" {...register("code")} error={errors.code?.message} />
        <div className="sm:col-span-2">
          <Input label="Mô tả" {...register("description")} error={errors.description?.message} />
        </div>
        <Input label="Logo URL" {...register("logoUrl")} />
        <Select
          label="Loại tích hợp"
          {...register("integrationType")}
          options={INTEGRATION_TYPES.map((type) => ({ value: type, label: INTEGRATION_TYPE_LABEL[type] }))}
        />
        {integrationType !== "SAML" && <Input label="Launch URL" {...register("launchUrl")} />}
        <Select
          label="Trạng thái"
          {...register("status")}
          options={[
            { value: "ACTIVE", label: "Đang hoạt động" },
            { value: "INACTIVE", label: "Ngừng hoạt động" },
          ]}
        />

        {integrationType === "SAML" && (
          <div className="sm:col-span-2 flex flex-col gap-4 border-t border-slate-100 pt-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Cấu hình SAML</h3>
              <p className="mt-1 text-xs text-slate-500">
                Chỉ nhập thông tin định danh công khai. Thông tin nhạy cảm được cấu hình tại hạ tầng backend.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Canva SP Entity ID"
                {...register("clientId")}
                error={errors.clientId?.message}
              />
              <Select
                label="Chế độ khởi chạy"
                {...register("config.launchMode")}
                options={[
                  { value: "IDP_INITIATED", label: "Keycloak IdP-initiated" },
                  { value: "SP_INITIATED", label: "Canva SP-initiated" },
                ]}
              />

              {samlLaunchMode === "IDP_INITIATED" && (
                <>
                  <Input
                    label="IdP-initiated SSO URL Name"
                    {...register("config.idpInitiatedSsoUrlName")}
                    error={errors.config?.idpInitiatedSsoUrlName?.message}
                  />
                  <Input label="RelayState" {...register("config.relayState")} />
                </>
              )}

              {samlLaunchMode === "SP_INITIATED" && (
                <div className="sm:col-span-2">
                  <Input
                    type="url"
                    label="SP-initiated Login URL"
                    placeholder="https://..."
                    {...register("config.spInitiatedLoginUrl")}
                    error={errors.config?.spInitiatedLoginUrl?.message}
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
                <input
                  type="checkbox"
                  {...register("config.requireEmail")}
                  className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Bắt buộc email trường khi đăng nhập SSO
              </label>

              <div className="sm:col-span-2">
                <Controller
                  control={control}
                  name="config.allowedEmailDomains"
                  render={({ field }) => (
                    <TagInput
                      label="Miền email được phép"
                      value={field.value ?? []}
                      onChange={field.onChange}
                      placeholder="Nhập miền rồi nhấn Enter"
                      hint="Ví dụ: tenant.edu.vn. Có thể nhập nhiều miền bằng dấu phẩy."
                      error={errors.config?.allowedEmailDomains?.message}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
