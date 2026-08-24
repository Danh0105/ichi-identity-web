"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSchools } from "@/features/schools/hooks";
import { useAcademicYears } from "@/features/academic-years/hooks";
import type { SchoolClass, ClassFormValues } from "@/types/class";

const schema = z.object({
  schoolId: z.string().min(1, "Vui lòng chọn trường"),
  academicYearId: z.string().min(1, "Vui lòng chọn năm học"),
  name: z.string().min(1, "Vui lòng nhập tên lớp"),
  grade: z.coerce.number().int("Vui lòng nhập khối hợp lệ").min(1, "Khối phải từ 1 đến 12").max(12, "Khối phải từ 1 đến 12"),
  status: z.enum(["ACTIVE", "ARCHIVED"]).optional(),
});

// z.coerce.number() accepts unknown as input (e.g. the raw string from a text
// input) and produces a number as output — the form's field values (what's
// bound to inputs/defaultValues) use the input shape, while onSubmit receives
// the coerced ClassFormValues shape.
type ClassFormInput = z.input<typeof schema>;

export function ClassFormModal({
  open,
  onClose,
  klass,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  klass?: SchoolClass;
  onSubmit: (values: ClassFormValues) => void;
  isSubmitting?: boolean;
}) {
  const schools = useSchools();
  const academicYears = useAcademicYears();
  const initialValues: ClassFormInput = klass
    ? {
        schoolId: klass.schoolId,
        academicYearId: klass.academicYearId,
        name: klass.name,
        grade: klass.grade,
        status: klass.status,
      }
    : {
        schoolId: "",
        academicYearId: "",
        name: "",
        // Left blank until the admin fills it in; z.coerce.number() accepts it.
        grade: "",
      };
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ClassFormInput, unknown, ClassFormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (open) reset(initialValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, klass]);

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title={klass ? "Chỉnh sửa lớp" : "Thêm lớp"}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button form="class-form" type="submit" loading={isSubmitting}>
            Lưu
          </Button>
        </>
      }
    >
      <form id="class-form" className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Select
          label="Trường"
          {...register("schoolId")}
          options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
          placeholder="Chọn trường"
          error={errors.schoolId?.message}
        />
        <Select
          label="Năm học"
          {...register("academicYearId")}
          options={(academicYears.data ?? []).map((y) => ({ value: y.id, label: y.name }))}
          placeholder="Chọn năm học"
          error={errors.academicYearId?.message}
        />
        <div className="grid grid-cols-2 gap-4">
          {klass && (
            <Input label="Mã lớp" value={klass.code} disabled hint="Mã do hệ thống tự động tạo." />
          )}
          <Input label="Khối" {...register("grade")} error={errors.grade?.message} />
        </div>
        <Input label="Tên lớp" {...register("name")} error={errors.name?.message} />
        {klass && (
          <Select
            label="Trạng thái"
            {...register("status")}
            options={[
              { value: "ACTIVE", label: "Đang hoạt động" },
              { value: "ARCHIVED", label: "Đã lưu trữ" },
            ]}
          />
        )}
      </form>
    </Modal>
  );
}
