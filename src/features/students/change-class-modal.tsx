"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useClasses } from "@/features/classes/hooks";
import type { Student } from "@/types/student";

export function ChangeClassModal({
  open,
  onClose,
  student,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  student: Student;
  onSubmit: (classId: string) => void;
  isSubmitting?: boolean;
}) {
  const classes = useClasses({ schoolId: student.schoolId });
  const [classId, setClassId] = useState("");

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chuyển lớp"
      description={`Học sinh: ${student.displayName} (${student.studentCode})`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button disabled={!classId} loading={isSubmitting} onClick={() => onSubmit(classId)}>
            Xác nhận
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Lớp hiện tại</p>
          <p className="mt-1 text-sm text-slate-800">{student.className}</p>
        </div>
        <Select
          label="Lớp mới"
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          options={(classes.data ?? [])
            .filter((c) => c.id !== student.classId)
            .map((c) => ({ value: c.id, label: c.name }))}
          placeholder="Chọn lớp"
        />
      </div>
    </Modal>
  );
}
