"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRetryStudentProvisioning } from "@/features/students/hooks";
import { useToast } from "@/components/feedback/toast-provider";
import { toUserMessage } from "@/services/api/api-error";
import type { Student } from "@/types/student";

/**
 * The most common FAILED cause is a duplicate email — PATCH can't fix it
 * because it refuses to touch a student that was never provisioned in
 * Keycloak, so this modal lets the admin override the email as part of the
 * retry itself.
 */
export function RetryProvisioningModal({ open, onClose, student }: { open: boolean; onClose: () => void; student: Student }) {
  const retry = useRetryStudentProvisioning(student.id);
  const { showToast } = useToast();
  const [email, setEmail] = useState(student.email ?? "");

  async function handleConfirm() {
    try {
      await retry.mutateAsync({ email });
      showToast("Đã thử lại tạo tài khoản thành công", "success");
      onClose();
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Thử lại tạo tài khoản"
      description={`Tạo tài khoản Keycloak cho ${student.displayName} (${student.studentCode}) đã thất bại. Kiểm tra lại email trước khi thử lại — nguyên nhân phổ biến nhất là email bị trùng với một tài khoản khác.`}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={retry.isPending}>
            Hủy
          </Button>
          <Button onClick={handleConfirm} loading={retry.isPending}>
            Thử lại
          </Button>
        </>
      }
    >
      <Input
        type="email"
        label="Email trường"
        autoComplete="off"
        hint="Để trống nếu học sinh không cần email riêng."
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </Modal>
  );
}
