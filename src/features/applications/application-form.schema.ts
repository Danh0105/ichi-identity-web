import { z } from "zod";
import { INTEGRATION_TYPE_LABEL } from "@/lib/status";
import type { ApplicationFormValues, IntegrationType } from "@/types/application";

export const INTEGRATION_TYPES = Object.keys(INTEGRATION_TYPE_LABEL) as IntegrationType[];

const DOMAIN_PATTERN = /^(?!-)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i;

const samlConfigSchema = z.object({
  launchMode: z.enum(["IDP_INITIATED", "SP_INITIATED"]),
  idpInitiatedSsoUrlName: z.string().optional(),
  spInitiatedLoginUrl: z.string().optional(),
  relayState: z.string().optional(),
  requireEmail: z.boolean(),
  allowedEmailDomains: z.array(z.string()).refine(
    (domains) => domains.every((domain) => DOMAIN_PATTERN.test(domain)),
    "Miền email không hợp lệ",
  ),
});

export const applicationFormSchema = z.object({
  code: z.string().min(1, "Vui lòng nhập mã ứng dụng"),
  name: z.string().min(1, "Vui lòng nhập tên ứng dụng"),
  description: z.string().min(1, "Vui lòng nhập mô tả"),
  logoUrl: z.string().optional(),
  integrationType: z.enum(INTEGRATION_TYPES as [IntegrationType, ...IntegrationType[]]),
  launchUrl: z.string().optional(),
  clientId: z.string().optional(),
  config: samlConfigSchema.optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
}).superRefine((values, context) => {
  if (values.integrationType !== "SAML") return;

  if (!values.clientId?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["clientId"],
      message: "Vui lòng nhập Canva SP Entity ID",
    });
  }

  if (!values.config) {
    context.addIssue({
      code: "custom",
      path: ["config"],
      message: "Vui lòng cấu hình chế độ khởi chạy SAML",
    });
    return;
  }
  if (values.config.launchMode === "IDP_INITIATED" && !values.config.idpInitiatedSsoUrlName?.trim()) {
    context.addIssue({
      code: "custom",
      path: ["config", "idpInitiatedSsoUrlName"],
      message: "Vui lòng nhập IdP-initiated SSO URL Name",
    });
  }

  if (values.config.launchMode === "SP_INITIATED") {
    const loginUrl = values.config.spInitiatedLoginUrl?.trim();
    let isHttps = false;
    if (loginUrl) {
      try {
        isHttps = new URL(loginUrl).protocol === "https:";
      } catch {
        isHttps = false;
      }
    }
    if (!isHttps) {
      context.addIssue({
        code: "custom",
        path: ["config", "spInitiatedLoginUrl"],
        message: "SP-initiated Login URL phải là URL HTTPS hợp lệ",
      });
    }
  }
});

function cleanOptional(value: string | undefined): string | undefined {
  return value?.trim() || undefined;
}

export function normalizeApplicationFormValues(values: ApplicationFormValues): ApplicationFormValues {
  const common = {
    ...values,
    code: values.code.trim(),
    name: values.name.trim(),
    description: values.description.trim(),
    logoUrl: cleanOptional(values.logoUrl),
  };

  if (values.integrationType !== "SAML" || !values.config) {
    return {
      ...common,
      launchUrl: cleanOptional(values.launchUrl),
      clientId: undefined,
      config: undefined,
    };
  }

  const allowedEmailDomains = [...new Set(
    values.config.allowedEmailDomains.map((domain) => domain.trim().replace(/^@/, "").toLowerCase()),
  )].filter(Boolean);

  if (values.config.launchMode === "SP_INITIATED") {
    return {
      ...common,
      launchUrl: undefined,
      clientId: cleanOptional(values.clientId),
      config: {
        launchMode: "SP_INITIATED",
        spInitiatedLoginUrl: cleanOptional(values.config.spInitiatedLoginUrl),
        requireEmail: values.config.requireEmail,
        allowedEmailDomains,
      },
    };
  }

  return {
    ...common,
    launchUrl: undefined,
    clientId: cleanOptional(values.clientId),
    config: {
      launchMode: "IDP_INITIATED",
      idpInitiatedSsoUrlName: cleanOptional(values.config.idpInitiatedSsoUrlName),
      relayState: cleanOptional(values.config.relayState),
      requireEmail: values.config.requireEmail,
      allowedEmailDomains,
    },
  };
}
