"use client";

import { useForm, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSchools } from "@/features/schools/hooks";
import { useClasses } from "@/features/classes/hooks";
import type { Teacher, TeacherFormValues } from "@/types/teacher";

export const teacherFormSchema = z.object({
  displayName: z.string().min(1, "Vui lòng nhập họ tên"),
  email: z.string().email("Email không hợp lệ").or(z.literal("")).optional(),
  phone: z.string().optional(),
  schoolId: z.string().min(1, "Vui lòng chọn trường"),
  classIds: z.array(z.string()),
});

export function TeacherFormModal({
  open,
  onClose,
  teacher,
  lockedSchoolId,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  teacher?: Teacher;
  lockedSchoolId?: string;
  onSubmit: (values: TeacherFormValues) => void;
  isSubmitting?: boolean;
}) {
  const schools = useSchools();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherFormSchema),
    values: teacher
      ? {
          displayName: teacher.displayName,
          email: teacher.email ?? "",
          phone: teacher.phone ?? undefined,
          schoolId: teacher.schoolId,
          classIds: teacher.classes.map((c) => c.id),
        }
      : { displayName: "", email: "", phone: "", schoolId: lockedSchoolId ?? "", classIds: [] },
  });

  const selectedSchoolId = useWatch({ control, name: "schoolId" });
  const classes = useClasses({ schoolId: selectedSchoolId || undefined });

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title={teacher ? "Chỉnh sửa giáo viên" : "Thêm giáo viên"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button form="teacher-form" type="submit" loading={isSubmitting}>
            Lưu
          </Button>
        </>
      }
    >
      <form
        id="teacher-form"
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => onSubmit({ ...values, email: values.email?.trim() || undefined }))}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {teacher && (
            <Input label="Mã giáo viên" value={teacher.teacherCode} disabled hint="Mã do hệ thống tự động tạo." />
          )}
          <Input label="Họ tên" {...register("displayName")} error={errors.displayName?.message} />
          <Input type="email" label="Email trường" {...register("email")} error={errors.email?.message} />
          <Input label="SĐT" {...register("phone")} />
          <Select
            label="Trường"
            {...register("schoolId")}
            disabled={!!lockedSchoolId}
            options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
            placeholder="Chọn trường"
            error={errors.schoolId?.message}
          />
        </div>

        <div>
          <p className="mb-1.5 text-sm font-medium text-slate-700">Lớp phụ trách</p>
          <Controller
            control={control}
            name="classIds"
            render={({ field }) => (
              <ClassCheckboxList
                selected={field.value}
                options={(classes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
                onChange={field.onChange}
              />
            )}
          />
        </div>
      </form>
    </Modal>
  );
}

function ClassCheckboxList({
  selected,
  options,
  onChange,
}: {
  selected: string[];
  options: { value: string; label: string }[];
  onChange: (value: string[]) => void;
}) {
  if (options.length === 0) {
    return <p className="text-sm text-slate-400">Chọn trường để xem danh sách lớp.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = selected.includes(option.value);
        return (
          <label
            key={option.value}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
              checked ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-300 text-slate-600"
            }`}
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() => {
                const next = checked ? selected.filter((id) => id !== option.value) : [...selected, option.value];
                onChange(next);
              }}
            />
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
