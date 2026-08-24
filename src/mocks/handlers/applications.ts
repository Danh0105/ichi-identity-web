import { mockApplications } from "@/mocks/data/applications";
import { mockCourses } from "@/mocks/data/courses";
import { mockStudents } from "@/mocks/data/students";
import { simulateLatency, nextMockId } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type {
  Application,
  ApplicationAssignment,
  ApplicationFormValues,
  ApplicationLaunchResult,
  CreateApplicationAssignmentInput,
} from "@/types/application";

const applications = [...mockApplications];
const applicationAssignments: ApplicationAssignment[] = [];

function currentMockStudent() {
  return mockStudents.find((student) => student.status === "ACTIVE");
}

function isAssignedToCurrentStudent(applicationId: string): boolean {
  const student = currentMockStudent();
  if (!student) return false;
  const enrolledCourseIds = new Set(mockCourses.map((course) => course.id));
  return applicationAssignments.some((assignment) => {
    if (assignment.applicationId !== applicationId) return false;
    switch (assignment.targetType) {
      case "USER":
        return assignment.userId === student.id;
      case "CLASS":
        return assignment.classId === student.classId;
      case "SCHOOL":
        return assignment.schoolId === student.schoolId;
      case "COURSE":
        return !!assignment.courseId && enrolledCourseIds.has(assignment.courseId);
    }
  });
}

function requireApplication(id: string): Application {
  const app = applications.find((a) => a.id === id);
  if (!app) {
    throw new ApiError({ code: "APPLICATION_NOT_FOUND", message: "Không tìm thấy ứng dụng.", status: 404 });
  }
  return app;
}

function getAssignmentTargetId(
  assignment: ApplicationAssignment | CreateApplicationAssignmentInput,
): string | undefined {
  switch (assignment.targetType) {
    case "USER":
      return assignment.userId ?? undefined;
    case "CLASS":
      return assignment.classId ?? undefined;
    case "SCHOOL":
      return assignment.schoolId ?? undefined;
    case "COURSE":
      return assignment.courseId ?? undefined;
  }
}

export const applicationMockHandlers = {
  async list(): Promise<Application[]> {
    return simulateLatency(applications);
  },
  async listMine(): Promise<Application[]> {
    return simulateLatency(
      applications.filter((application) =>
        application.status === "ACTIVE" && isAssignedToCurrentStudent(application.id),
      ),
    );
  },
  async create(values: ApplicationFormValues): Promise<Application> {
    const app: Application = { id: nextMockId("app"), ...values };
    applications.unshift(app);
    return simulateLatency(app);
  },
  async update(id: string, values: Partial<ApplicationFormValues>): Promise<Application> {
    const app = requireApplication(id);
    Object.assign(app, values);
    return simulateLatency(app);
  },
  async listAssignments(applicationId: string): Promise<ApplicationAssignment[]> {
    requireApplication(applicationId);
    return simulateLatency(
      applicationAssignments.filter((assignment) => assignment.applicationId === applicationId),
    );
  },
  async createAssignment(
    applicationId: string,
    values: CreateApplicationAssignmentInput,
  ): Promise<ApplicationAssignment> {
    requireApplication(applicationId);
    const targetId = getAssignmentTargetId(values);
    const duplicate = applicationAssignments.some(
      (assignment) =>
        assignment.applicationId === applicationId &&
        assignment.targetType === values.targetType &&
        getAssignmentTargetId(assignment) === targetId,
    );
    if (duplicate) {
      throw new ApiError({
        code: "APPLICATION_ASSIGNMENT_EXISTS",
        message: "Đối tượng này đã được cấp quyền sử dụng ứng dụng.",
        status: 409,
      });
    }

    const assignment: ApplicationAssignment = {
      id: nextMockId("application-assignment"),
      applicationId,
      ...values,
      createdAt: new Date().toISOString(),
    };
    applicationAssignments.unshift(assignment);
    return simulateLatency(assignment);
  },
  async deleteAssignment(applicationId: string, assignmentId: string): Promise<void> {
    requireApplication(applicationId);
    const index = applicationAssignments.findIndex(
      (assignment) => assignment.applicationId === applicationId && assignment.id === assignmentId,
    );
    if (index < 0) {
      throw new ApiError({
        code: "APPLICATION_ASSIGNMENT_NOT_FOUND",
        message: "Không tìm thấy quyền sử dụng ứng dụng.",
        status: 404,
      });
    }
    applicationAssignments.splice(index, 1);
    return simulateLatency(undefined);
  },
  async launch(id: string): Promise<ApplicationLaunchResult> {
    const app = requireApplication(id);
    const student = currentMockStudent();
    if (!student || !isAssignedToCurrentStudent(id)) {
      throw new ApiError({
        code: "APPLICATION_NOT_ASSIGNED",
        message: "Bạn chưa được cấp quyền sử dụng ứng dụng này.",
        status: 403,
      });
    }
    if (app.status !== "ACTIVE") {
      throw new ApiError({
        code: "APPLICATION_INACTIVE",
        message: "Ứng dụng hiện không hoạt động.",
        status: 403,
      });
    }

    if (app.integrationType === "SAML") {
      if (app.config?.requireEmail && !student.email) {
        throw new ApiError({
          code: "SCHOOL_EMAIL_REQUIRED",
          message: "SAML launch requires a school email address",
          status: 400,
        });
      }
      const emailDomain = student.email?.trim().toLowerCase().split("@").pop();
      const allowedDomains = (app.config?.allowedEmailDomains ?? []).map((domain) => domain.toLowerCase());
      if (allowedDomains.length > 0 && (!emailDomain || !allowedDomains.includes(emailDomain))) {
        throw new ApiError({
          code: "EMAIL_DOMAIN_NOT_ALLOWED",
          message: "Email domain is not allowed",
          status: 400,
        });
      }
      return simulateLatency({
        redirectUrl: `/mock-sso/${app.config?.idpInitiatedSsoUrlName ?? app.id}`,
        launchMethod: "REDIRECT",
      });
    }

    if (!app.launchUrl) {
      throw new ApiError({
        code: "INTEGRATION_NOT_IMPLEMENTED",
        message: "Loại tích hợp chưa được hỗ trợ.",
        status: 501,
      });
    }
    return simulateLatency({
      redirectUrl: app.launchUrl,
      launchMethod: app.integrationType === "ICHI_NATIVE" ? "REDIRECT" : "NEW_TAB",
    });
  },
};
