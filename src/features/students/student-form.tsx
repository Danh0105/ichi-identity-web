"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSchools } from "@/features/schools/hooks";
import { useClasses } from "@/features/classes/hooks";
import { studentFormSchema } from "./student-form.schema";
import type { Student, StudentFormValues } from "@/types/student";

export function StudentFormModal({
  open,
  onClose,
  student,
  lockedSchoolId,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  student?: Student;
  lockedSchoolId?: string;
  onSubmit: (values: StudentFormValues) => void;
  isSubmitting?: boolean;
}) {
  const schools = useSchools();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    values: student
      ? {
          displayName: student.displayName,
          email: student.email ?? "",
          dateOfBirth: (student.dateOfBirth ?? "").slice(0, 10),
          gender: student.gender ?? "MALE",
          schoolId: student.schoolId,
          classId: student.classId,
          parentName: student.parentName ?? undefined,
          parentPhone: student.parentPhone ?? undefined,
        }
      : {
          displayName: "",
          email: "",
          dateOfBirth: "",
          gender: "MALE",
          schoolId: lockedSchoolId ?? "",
          classId: "",
          parentName: "",
          parentPhone: "",
        },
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
      title={student ? "Chỉnh sửa học sinh" : "Thêm học sinh"}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button form="student-form" type="submit" loading={isSubmitting}>
            Lưu
          </Button>
        </>
      }
    >
      <form
        id="student-form"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        autoComplete="off"
        onSubmit={handleSubmit((values) => onSubmit({ ...values, email: values.email?.trim() || undefined }))}
      >
        {student && (
          <Input
            label="Mã học sinh"
            value={student.studentCode}
            disabled
            hint="Mã do hệ thống tự động tạo."
          />
        )}
        <Input label="Họ tên" {...register("displayName")} error={errors.displayName?.message} />
        {student ? (
          <Input
            type="email"
            label="Email trường"
            autoComplete="off"
            hint="Để trống nếu học sinh không cần email riêng — trình duyệt có thể tự điền email đã lưu trước đó, hãy kiểm tra kỹ trước khi lưu."
            {...register("email")}
            error={errors.email?.message}
          />
        ) : (
          <Input
            label="Email trường"
            value="Tự động tạo theo tài khoản Google Workspace"
            disabled
            hint="Không cần nhập — hệ thống dùng luôn email được cấp khi tạo tài khoản Google Workspace."
          />
        )}
        <Input type="date" label="Ngày sinh" {...register("dateOfBirth")} error={errors.dateOfBirth?.message} />
        <Select
          label="Giới tính"
          {...register("gender")}
          options={[
            { value: "MALE", label: "Nam" },
            { value: "FEMALE", label: "Nữ" },
            { value: "OTHER", label: "Khác" },
          ]}
        />
        <Select
          label="Trường"
          {...register("schoolId")}
          disabled={!!lockedSchoolId}
          options={(schools.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
          placeholder="Chọn trường"
          error={errors.schoolId?.message}
        />
        <Select
          label="Lớp"
          {...register("classId")}
          options={(classes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Chọn lớp"
          error={errors.classId?.message}
        />
        <Input label="Tên phụ huynh" {...register("parentName")} />
        <Input label="SĐT phụ huynh" {...register("parentPhone")} />
      </form>
    </Modal>
  );
}
