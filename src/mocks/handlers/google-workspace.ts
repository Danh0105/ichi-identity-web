import { mockStudents } from "@/mocks/data/students";
import { mockSchools } from "@/mocks/data/schools";
import { mockClasses } from "@/mocks/data/classes";
import { simulateLatency } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type {
  ExternalIdentity,
  GoogleWorkspaceIdentityStatus,
  GoogleWorkspaceIntegrationStatus,
  GoogleWorkspaceStats,
  OrgUnitStatus,
} from "@/types/google-workspace";

const PROVIDER = "GOOGLE_WORKSPACE";
const STUDENT_DOMAIN = "students.ichiskill.vn";

function seedStatus(index: number): GoogleWorkspaceIdentityStatus | null {
  // Deterministic variety so the demo shows every state, including "never provisioned" (null).
  const cycle = index % 9;
  if (cycle === 0) return null;
  if (cycle === 1) return "PENDING";
  if (cycle === 2) return "PROVISIONING";
  if (cycle === 3) return "FAILED";
  if (cycle === 4) return "SUSPENDED";
  if (cycle === 5) return "DEPROVISIONED";
  return "ACTIVE";
}

const identitiesByStudentId = new Map<string, ExternalIdentity | null>();
const passwordByStudentId = new Map<string, string>();

mockStudents.forEach((student, index) => {
  const status = seedStatus(index);
  if (!status) {
    identitiesByStudentId.set(student.id, null);
    return;
  }
  const externalEmail = `${student.studentCode.toLowerCase()}@${STUDENT_DOMAIN}`;
  identitiesByStudentId.set(student.id, {
    provider: PROVIDER,
    externalEmail: status === "PENDING" ? null : externalEmail,
    status,
    orgUnitPath: status === "PENDING" ? null : `/Students/${student.schoolId}/${student.className}`,
    lastSyncedAt: status === "PENDING" ? null : "2026-08-15T02:30:00.000Z",
    lastError: status === "FAILED" ? "Domain user limit reached. Start paid subscription." : null,
  });
});

// Guaranteed demo record: the acceptance-flow student starts FAILED so the retry action is demoable.
identitiesByStudentId.set("student-demo", {
  provider: PROVIDER,
  externalEmail: "hs000123@students.ichiskill.vn",
  status: "FAILED",
  orgUnitPath: "/Students/school-1/Lớp 3A",
  lastSyncedAt: "2026-08-18T09:12:00.000Z",
  lastError: "Domain user limit reached. Start paid subscription.",
});

/** Used by the students mock handler to filter by `googleStatus`. */
export function getMockGoogleWorkspaceStatus(studentId: string): GoogleWorkspaceIdentityStatus | null {
  return identitiesByStudentId.get(studentId)?.status ?? null;
}

/** Used by the students mock handler's getCredentials(). */
export function getMockGoogleWorkspacePassword(studentId: string): string | null {
  return passwordByStudentId.get(studentId) ?? null;
}

export const googleWorkspaceMockHandlers = {
  async listExternalIdentities(studentId: string): Promise<ExternalIdentity[]> {
    const identity = identitiesByStudentId.get(studentId);
    return simulateLatency(identity ? [identity] : []);
  },

  async retryGoogleWorkspace(studentId: string): Promise<void> {
    const identity = identitiesByStudentId.get(studentId);
    if (!identity) {
      throw new ApiError({
        code: "EXTERNAL_IDENTITY_NOT_FOUND",
        message: "Học sinh chưa từng được cấp Google Workspace.",
        status: 404,
      });
    }
    if (identity.status !== "FAILED") {
      throw new ApiError({
        code: "EXTERNAL_IDENTITY_NOT_RETRYABLE",
        message: "Trạng thái hiện tại không phải Thất bại nên không thể thử lại.",
        status: 409,
      });
    }
    identitiesByStudentId.set(studentId, {
      ...identity,
      status: "ACTIVE",
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
    });
    return simulateLatency(undefined);
  },

  async syncGoogleWorkspace(studentId: string): Promise<ExternalIdentity> {
    const identity = identitiesByStudentId.get(studentId);
    if (!identity) {
      throw new ApiError({
        code: "EXTERNAL_IDENTITY_NOT_FOUND",
        message: "Học sinh chưa từng được cấp Google Workspace.",
        status: 404,
      });
    }
    const synced: ExternalIdentity = { ...identity, lastSyncedAt: new Date().toISOString() };
    identitiesByStudentId.set(studentId, synced);
    return simulateLatency(synced);
  },

  async resetPassword(studentId: string): Promise<{ temporaryPassword: string }> {
    const identity = identitiesByStudentId.get(studentId);
    if (!identity?.externalEmail) {
      throw new ApiError({
        code: "EXTERNAL_IDENTITY_NOT_FOUND",
        message: "Học sinh chưa có tài khoản Google Workspace.",
        status: 404,
      });
    }
    identitiesByStudentId.set(studentId, { ...identity, lastSyncedAt: new Date().toISOString() });
    const temporaryPassword = `Gws@${Math.random().toString(36).slice(-8)}`;
    passwordByStudentId.set(studentId, temporaryPassword);
    return simulateLatency({ temporaryPassword });
  },

  async getStatus(): Promise<GoogleWorkspaceIntegrationStatus> {
    return simulateLatency({
      enabled: true,
      configured: true,
      apiReachable: true,
      studentDomain: STUDENT_DOMAIN,
      authMode: "DOMAIN_WIDE_DELEGATION",
      error: null,
    });
  },

  async getStats(): Promise<GoogleWorkspaceStats> {
    const stats: GoogleWorkspaceStats = {
      pending: 0,
      provisioning: 0,
      active: 0,
      suspended: 0,
      failed: 0,
      deprovisioned: 0,
    };
    for (const identity of identitiesByStudentId.values()) {
      if (!identity) continue;
      switch (identity.status) {
        case "PENDING":
          stats.pending += 1;
          break;
        case "PROVISIONING":
          stats.provisioning += 1;
          break;
        case "ACTIVE":
          stats.active += 1;
          break;
        case "SUSPENDED":
          stats.suspended += 1;
          break;
        case "FAILED":
          stats.failed += 1;
          break;
        case "DEPROVISIONED":
          stats.deprovisioned += 1;
          break;
      }
    }
    return simulateLatency(stats);
  },

  async getSchoolOrgUnitStatus(schoolId: string): Promise<OrgUnitStatus> {
    const school = mockSchools.find((s) => s.id === schoolId);
    if (!school) {
      throw new ApiError({ code: "SCHOOL_NOT_FOUND", message: "Không tìm thấy trường.", status: 404 });
    }
    return simulateLatency({
      orgUnitPath: `/Students/${school.code}`,
      status: "SUCCESS",
      lastError: null,
      lastSyncedAt: "2026-08-15T02:30:00.000Z",
    });
  },

  async getClassOrgUnitStatus(classId: string): Promise<OrgUnitStatus> {
    const klass = mockClasses.find((c) => c.id === classId);
    if (!klass) {
      throw new ApiError({ code: "CLASS_NOT_FOUND", message: "Không tìm thấy lớp học.", status: 404 });
    }
    const school = mockSchools.find((s) => s.id === klass.schoolId);
    return simulateLatency({
      orgUnitPath: `/Students/${school?.code ?? klass.schoolId}/Grade-${klass.grade}/${klass.code}`,
      status: "SUCCESS",
      lastError: null,
      lastSyncedAt: "2026-08-15T02:30:00.000Z",
    });
  },
};
