"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSchools } from "@/features/schools/hooks";
import { useClasses } from "@/features/classes/hooks";
import type { Student } from "@/types/student";

export function ChangeSchoolModal({
  open,
  onClose,
  student,
  onSubmit,
  isSubmitting,
}: {
  open: boolean;
  onClose: () => void;
  student: Student;
  onSubmit: (schoolId: string, classId: string) => void;
  isSubmitting?: boolean;
}) {
  const schools = useSchools();
  const [schoolId, setSchoolId] = useState("");
  const [classId, setClassId] = useState("");
  const classes = useClasses({ schoolId: schoolId || undefined });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chuyển trường"
      description={`Học sinh: ${student.displayName} (${student.studentCode})`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button disabled={!schoolId || !classId} loading={isSubmitting} onClick={() => onSubmit(schoolId, classId)}>
            Xác nhận
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Trường mới"
          value={schoolId}
          onChange={(e) => {
            setSchoolId(e.target.value);
            setClassId("");
          }}
          options={(schools.data ?? []).filter((s) => s.id !== student.schoolId).map((s) => ({ value: s.id, label: s.name }))}
          placeholder="Chọn trường"
        />
        <Select
          label="Lớp mới"
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          options={(classes.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
          placeholder={schoolId ? "Chọn lớp" : "Chọn trường trước"}
          disabled={!schoolId}
        />
      </div>
    </Modal>
  );
}
