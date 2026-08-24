import { describe, expect, it } from "vitest";
import { getSsoReadiness } from "./sso-readiness";
import type { Application } from "@/types/application";

const applications: Application[] = [{
  id: "saml-app",
  code: "CANVA",
  name: "Canva Education",
  description: "Canva",
  integrationType: "SAML",
  status: "ACTIVE",
  config: {
    requireEmail: true,
    allowedEmailDomains: ["tenant.edu.vn"],
  },
}];

describe("getSsoReadiness", () => {
  it("marks an account ready only when its email domain is configured by an active SAML app", () => {
    expect(getSsoReadiness("student@tenant.edu.vn", applications).ready).toBe(true);
    expect(getSsoReadiness("student@personal.example", applications).ready).toBe(false);
    expect(getSsoReadiness(undefined, applications).ready).toBe(false);
  });

  it("does not use domains from inactive SAML apps", () => {
    expect(getSsoReadiness("student@tenant.edu.vn", [{ ...applications[0], status: "INACTIVE" }]).ready).toBe(false);
  });
});
