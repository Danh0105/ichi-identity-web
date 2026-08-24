import { describe, expect, it } from "vitest";
import {
  applicationFormSchema,
  normalizeApplicationFormValues,
} from "./application-form.schema";
import type { ApplicationFormValues } from "@/types/application";

const baseValues: ApplicationFormValues = {
  code: "CANVA",
  name: "Canva Education",
  description: "Thiết kế sáng tạo",
  integrationType: "SAML",
  status: "ACTIVE",
  clientId: "canva-sp",
  config: {
    launchMode: "IDP_INITIATED",
    idpInitiatedSsoUrlName: "canva",
    relayState: "tenant-state",
    requireEmail: true,
    allowedEmailDomains: ["tenant.edu.vn"],
  },
};

describe("applicationFormSchema", () => {
  it("accepts an IdP-initiated SAML configuration", () => {
    expect(applicationFormSchema.safeParse(baseValues).success).toBe(true);
  });

  it("requires the Canva SP Entity ID for SAML", () => {
    const result = applicationFormSchema.safeParse({ ...baseValues, clientId: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.clientId?.[0]).toMatch(/SP Entity ID/i);
    }
  });

  it("requires HTTPS for an SP-initiated login URL", () => {
    const result = applicationFormSchema.safeParse({
      ...baseValues,
      config: {
        ...baseValues.config!,
        launchMode: "SP_INITIATED",
        spInitiatedLoginUrl: "http://example.test/login",
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid allowed email domains", () => {
    const result = applicationFormSchema.safeParse({
      ...baseValues,
      config: { ...baseValues.config!, allowedEmailDomains: ["https://tenant.edu.vn"] },
    });
    expect(result.success).toBe(false);
  });
});

describe("normalizeApplicationFormValues", () => {
  it("keeps only fields relevant to the selected SAML launch mode", () => {
    const values = normalizeApplicationFormValues({
      ...baseValues,
      clientId: "  canva-sp  ",
      config: {
        ...baseValues.config!,
        launchMode: "SP_INITIATED",
        idpInitiatedSsoUrlName: "should-be-removed",
        relayState: "should-be-removed",
        spInitiatedLoginUrl: "  https://tenant.example/login  ",
        allowedEmailDomains: ["@Tenant.edu.vn", "tenant.edu.vn"],
      },
    });

    expect(values.clientId).toBe("canva-sp");
    expect(values.launchUrl).toBeUndefined();
    expect(values.config).toEqual({
      launchMode: "SP_INITIATED",
      spInitiatedLoginUrl: "https://tenant.example/login",
      requireEmail: true,
      allowedEmailDomains: ["tenant.edu.vn"],
    });
    expect(values.config).not.toHaveProperty("relayState");
    expect(values.config).not.toHaveProperty("idpInitiatedSsoUrlName");
  });
});
