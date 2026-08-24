"use client";

import { KeyRound, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/use-auth";
import { useMyCredentials } from "@/features/account/hooks";
import { CredentialsRevealCard } from "@/features/account/components/credentials-reveal-card";

export default function AccountSecurityPage() {
  const { openAccountManagement } = useAuth();
  const credentials = useMyCredentials();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bảo mật"
        description="Quản lý mật khẩu và bảo mật tài khoản."
        breadcrumb={[{ label: "Tài khoản", href: "/account" }, { label: "Bảo mật" }]}
      />

      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <KeyRound className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Đổi mật khẩu</p>
            <p className="mt-0.5 max-w-md text-sm text-slate-500">
              Mật khẩu được quản lý bởi hệ thống xác thực ICHI SKILL. Bạn sẽ được chuyển đến trang quản lý tài khoản
              an toàn để đổi mật khẩu.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={openAccountManagement}>
          Đổi mật khẩu
          <ExternalLink className="size-4" />
        </Button>
      </div>

      <CredentialsRevealCard title="Mật khẩu hiện tại của tôi" query={credentials} />
    </div>
  );
}
