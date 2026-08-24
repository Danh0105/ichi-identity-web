"use client";

import { Badge } from "@/components/ui/badge";
import { useApplications } from "@/features/applications/hooks";
import type { Application } from "@/types/application";

export interface SsoReadinessResult {
  ready: boolean;
  label: string;
  description: string;
}

export function getSsoReadiness(
  email: string | null | undefined,
  applications: Application[],
): SsoReadinessResult {
  if (!email?.trim()) {
    return {
      ready: false,
      label: "Chưa sẵn sàng SSO",
      description: "Tài khoản chưa có email trường.",
    };
  }

  const allowedDomains = new Set(
    applications
      .filter((application) => application.status === "ACTIVE" && application.integrationType === "SAML")
      .flatMap((application) => application.config?.allowedEmailDomains ?? [])
      .map((domain) => domain.trim().replace(/^@/, "").toLowerCase())
      .filter(Boolean),
  );

  if (allowedDomains.size === 0) {
    return {
      ready: false,
      label: "Chưa sẵn sàng SSO",
      description: "Chưa có miền email SAML nào được cấu hình.",
    };
  }

  const emailDomain = email.trim().toLowerCase().split("@").pop() ?? "";
  if (allowedDomains.has(emailDomain)) {
    return {
      ready: true,
      label: "Sẵn sàng SSO",
      description: "Email thuộc miền được ứng dụng SAML cho phép.",
    };
  }

  return {
    ready: false,
    label: "Chưa sẵn sàng SSO",
    description: "Miền email chưa được ứng dụng SAML cho phép.",
  };
}

export function SsoReadiness({ email }: { email: string | null | undefined }) {
  const applications = useApplications();

  if (applications.isLoading) {
    return <Badge tone="neutral">Đang kiểm tra SSO</Badge>;
  }
  if (applications.isError) {
    return <Badge tone="warning">Không thể kiểm tra SSO</Badge>;
  }

  const result = getSsoReadiness(email, applications.data ?? []);
  return (
    <span className="flex flex-col items-end gap-1 text-right">
      <Badge tone={result.ready ? "success" : "warning"}>{result.label}</Badge>
      <span className="max-w-xs text-xs font-normal text-slate-500">{result.description}</span>
    </span>
  );
}
