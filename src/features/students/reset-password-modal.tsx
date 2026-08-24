"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useResetStudentPassword } from "@/features/students/hooks";
import { useToast } from "@/components/feedback/toast-provider";
import { toUserMessage } from "@/services/api/api-error";
import type { Student } from "@/types/student";

export function ResetPasswordModal({ open, onClose, student }: { open: boolean; onClose: () => void; student: Student }) {
  const resetPassword = useResetStudentPassword(student.id);
  const { showToast } = useToast();
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleClose() {
    setTemporaryPassword(null);
    setCopied(false);
    onClose();
  }

  async function handleConfirm() {
    try {
      const result = await resetPassword.mutateAsync();
      setTemporaryPassword(result.temporaryPassword);
    } catch (error) {
      showToast(toUserMessage(error), "error");
    }
  }

  async function handleCopy() {
    if (!temporaryPassword) return;
    await navigator.clipboard.writeText(temporaryPassword);
    setCopied(true);
    showToast("Đã sao chép mật khẩu tạm thời", "success");
  }

  if (temporaryPassword) {
    return (
      <Modal
        open={open}
        onClose={handleClose}
        title="Mật khẩu tạm thời"
        size="sm"
        footer={<Button onClick={handleClose}>Đóng</Button>}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <code className="text-base font-semibold tracking-wide text-slate-900">{temporaryPassword}</code>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Sao chép mật khẩu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
            >
              {copied ? <Check className="size-4 text-emerald-600" /> : <Copy className="size-4" />}
            </button>
          </div>
          <p className="text-xs text-amber-700">
            Học sinh sẽ được yêu cầu đổi mật khẩu khi đăng nhập lần tiếp theo.
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Đặt lại mật khẩu"
      description={`Bạn có chắc muốn đặt lại mật khẩu cho ${student.displayName} (${student.studentCode})?`}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={resetPassword.isPending}>
            Hủy
          </Button>
          <Button onClick={handleConfirm} loading={resetPassword.isPending}>
            Xác nhận
          </Button>
        </>
      }
    />
  );
}
