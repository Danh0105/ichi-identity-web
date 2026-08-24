"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { School, SchoolFormValues, SchoolUpdateValues } from "@/types/school";

const schema = z.object({
  name: z.string().min(1, "Vui lòng nhập tên trường"),
  address: z.string().min(1, "Vui lòng nhập địa chỉ"),
  status: z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]),
});

type FormState = z.infer<typeof schema>;

export function SchoolFormModal({
  open,
  onClose,
  school,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  school?: School;
  onSubmit: (values: SchoolFormValues | SchoolUpdateValues) => void;
  isSubmitting?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormState>({
    resolver: zodResolver(schema),
    values: school
      ? { name: school.name, address: school.address, status: school.status }
      : { name: "", address: "", status: "ACTIVE" },
  });

  function handleFormSubmit(values: FormState) {
    // New schools always start ACTIVE server-side - CreateSchoolDto has no
    // `status` field and rejects unknown properties, so it must be omitted
    // entirely rather than sent as "ACTIVE".
    if (school) {
      onSubmit({ name: values.name, address: values.address, status: values.status });
    } else {
      onSubmit({ name: values.name, address: values.address });
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title={school ? "Chỉnh sửa trường" : "Thêm trường"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button form="school-form" type="submit" loading={isSubmitting}>
            Lưu
          </Button>
        </>
      }
    >
      <form id="school-form" className="flex flex-col gap-4" onSubmit={handleSubmit(handleFormSubmit)}>
        {school && <Input label="Mã trường" value={school.code} disabled hint="Mã do hệ thống tự động tạo." />}
        <Input label="Tên trường" {...register("name")} error={errors.name?.message} />
        <Input label="Địa chỉ" {...register("address")} error={errors.address?.message} />
        {school && (
          <Select
            label="Trạng thái"
            {...register("status")}
            options={[
              { value: "ACTIVE", label: "Đang hoạt động" },
              { value: "INACTIVE", label: "Ngừng hoạt động" },
              { value: "ARCHIVED", label: "Đã lưu trữ" },
            ]}
          />
        )}
      </form>
    </Modal>
  );
}
