import { describe, expect, it } from "vitest";
import { mockStudents } from "@/mocks/data/students";
import { applicationMockHandlers } from "./applications";

const applicationValues = {
  code: "ASSIGNMENT_TEST_APP",
  name: "Ứng dụng kiểm thử cấp quyền",
  description: "Dùng để kiểm thử quyền sử dụng ứng dụng.",
  integrationType: "EXTERNAL_LINK" as const,
  launchUrl: "https://example.com",
  status: "ACTIVE" as const,
};

describe("applicationMockHandlers assignments", () => {
  it("only exposes active applications assigned to the current student", async () => {
    const currentStudent = mockStudents.find((student) => student.status === "ACTIVE");
    expect(currentStudent).toBeDefined();

    const application = await applicationMockHandlers.create(applicationValues);
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).not.toContain(application.id);

    const classAssignment = await applicationMockHandlers.createAssignment(application.id, {
      targetType: "CLASS",
      classId: currentStudent!.classId,
    });
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).toContain(application.id);

    await applicationMockHandlers.deleteAssignment(application.id, classAssignment.id);
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).not.toContain(application.id);

    const schoolAssignment = await applicationMockHandlers.createAssignment(application.id, {
      targetType: "SCHOOL",
      schoolId: currentStudent!.schoolId,
    });
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).toContain(application.id);
    await applicationMockHandlers.deleteAssignment(application.id, schoolAssignment.id);

    const userAssignment = await applicationMockHandlers.createAssignment(application.id, {
      targetType: "USER",
      userId: currentStudent!.id,
    });
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).toContain(application.id);
    await applicationMockHandlers.deleteAssignment(application.id, userAssignment.id);

    const inactiveApplication = await applicationMockHandlers.create({
      ...applicationValues,
      code: "INACTIVE_ASSIGNMENT_TEST_APP",
      status: "INACTIVE",
    });
    await applicationMockHandlers.createAssignment(inactiveApplication.id, {
      targetType: "SCHOOL",
      schoolId: currentStudent!.schoolId,
    });
    expect((await applicationMockHandlers.listMine()).map((item) => item.id)).not.toContain(inactiveApplication.id);
  }, 10_000);

  it("launches assigned SAML and external apps through the backend mock contract", async () => {
    const currentStudent = mockStudents.find((student) => student.status === "ACTIVE");
    expect(currentStudent?.email).toBeTruthy();

    const externalApplication = await applicationMockHandlers.create({
      ...applicationValues,
      code: "EXTERNAL_LAUNCH_TEST_APP",
      launchUrl: "https://external.example.test/start",
    });
    await applicationMockHandlers.createAssignment(externalApplication.id, {
      targetType: "USER",
      userId: currentStudent!.id,
    });
    await expect(applicationMockHandlers.launch(externalApplication.id)).resolves.toEqual({
      redirectUrl: "https://external.example.test/start",
      launchMethod: "NEW_TAB",
    });

    const emailDomain = currentStudent!.email!.split("@").pop()!;
    const samlApplication = await applicationMockHandlers.create({
      ...applicationValues,
      code: "SAML_LAUNCH_TEST_APP",
      integrationType: "SAML",
      clientId: "test-sp",
      launchUrl: undefined,
      config: {
        launchMode: "IDP_INITIATED",
        idpInitiatedSsoUrlName: "test-saml-app",
        requireEmail: true,
        allowedEmailDomains: [emailDomain],
      },
    });
    await applicationMockHandlers.createAssignment(samlApplication.id, {
      targetType: "USER",
      userId: currentStudent!.id,
    });
    await expect(applicationMockHandlers.launch(samlApplication.id)).resolves.toEqual({
      redirectUrl: "/mock-sso/test-saml-app",
      launchMethod: "REDIRECT",
    });

    const unassignedApplication = await applicationMockHandlers.create({
      ...applicationValues,
      code: "UNASSIGNED_LAUNCH_TEST_APP",
    });
    await expect(applicationMockHandlers.launch(unassignedApplication.id)).rejects.toMatchObject({ status: 403 });
  }, 10_000);
});
