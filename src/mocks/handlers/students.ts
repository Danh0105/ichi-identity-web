import { mockStudents } from "@/mocks/data/students";
import { mockClasses } from "@/mocks/data/classes";
import { mockSchools } from "@/mocks/data/schools";
import { paginate, simulateLatency, nextMockId } from "@/mocks/simulate";
import { getMockGoogleWorkspaceStatus, getMockGoogleWorkspacePassword } from "@/mocks/handlers/google-workspace";
import type { Student, StudentFilters, StudentFormValues, StudentHistoryEntry } from "@/types/student";
import type { PaginatedData } from "@/types/api";
import type { StoredCredentials } from "@/types/credentials";
import { ApiError } from "@/services/api/api-error";

const students = [...mockStudents];
const historyByStudent = new Map<string, StudentHistoryEntry[]>();
const keycloakPasswordByStudent = new Map<string, string>();

function requireStudent(id: string): Student {
  const student = students.find((s) => s.id === id);
  if (!student) {
    throw new ApiError({ code: "STUDENT_NOT_FOUND", message: "Không tìm thấy học sinh.", status: 404 });
  }
  return student;
}

function pushHistory(studentId: string, action: string, detail?: string) {
  const entries = historyByStudent.get(studentId) ?? [];
  entries.unshift({ id: nextMockId("history"), time: new Date().toISOString(), action, detail });
  historyByStudent.set(studentId, entries);
}

function generateStudentCode(): string {
  const highestNumber = students.reduce((highest, student) => {
    const match = /^HS(\d+)$/.exec(student.studentCode);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return `HS${String(highestNumber + 1).padStart(6, "0")}`;
}

export const studentMockHandlers = {
  async list(filters: StudentFilters): Promise<PaginatedData<Student>> {
    let result = students;
    if (filters.search) {
      const term = filters.search.trim().toLowerCase();
      result = result.filter(
        (s) =>
          s.displayName.toLowerCase().includes(term) ||
          s.studentCode.toLowerCase().includes(term) ||
          s.username.toLowerCase().includes(term),
      );
    }
    if (filters.schoolId) result = result.filter((s) => s.schoolId === filters.schoolId);
    if (filters.classId) result = result.filter((s) => s.classId === filters.classId);
    if (filters.status) result = result.filter((s) => s.status === filters.status);
    if (filters.googleStatus) {
      result = result.filter((s) => getMockGoogleWorkspaceStatus(s.id) === filters.googleStatus);
    }

    return simulateLatency(paginate(result, filters));
  },

  async get(id: string): Promise<Student> {
    return simulateLatency(requireStudent(id));
  },

  async create(values: StudentFormValues): Promise<Student> {
    const school = mockSchools.find((s) => s.id === values.schoolId);
    const klass = mockClasses.find((c) => c.id === values.classId);
    const studentCode = generateStudentCode();
    const student: Student = {
      id: nextMockId("student"),
      studentCode,
      displayName: values.displayName,
      username: studentCode,
      email: values.email,
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      schoolId: values.schoolId,
      schoolName: school?.name ?? "",
      classId: values.classId,
      className: klass?.name ?? "",
      parentName: values.parentName,
      parentPhone: values.parentPhone,
      status: "PROVISIONING",
      progress: 0,
      createdAt: new Date().toISOString(),
    };
    students.unshift(student);
    keycloakPasswordByStudent.set(student.id, `Ichi@${Math.random().toString(36).slice(-6)}`);
    pushHistory(student.id, "CREATE", "Tạo tài khoản học sinh");
    return simulateLatency(student);
  },

  async update(id: string, values: Partial<StudentFormValues>): Promise<Student> {
    const student = requireStudent(id);
    Object.assign(student, values);
    pushHistory(id, "UPDATE", "Cập nhật thông tin học sinh");
    return simulateLatency(student);
  },

  async resetPassword(id: string): Promise<{ temporaryPassword: string }> {
    requireStudent(id);
    pushHistory(id, "RESET_PASSWORD", "Đặt lại mật khẩu");
    const temp = `Ichi@${Math.random().toString(36).slice(-6)}`;
    keycloakPasswordByStudent.set(id, temp);
    return simulateLatency({ temporaryPassword: temp });
  },

  async retryProvisioning(id: string, payload: { email?: string } = {}): Promise<Student> {
    const student = requireStudent(id);
    if (student.status !== "FAILED") {
      throw new ApiError({
        code: "USER_PROVISIONING_NOT_RETRYABLE",
        message: `Không thể thử lại từ trạng thái ${student.status}.`,
        status: 409,
      });
    }
    if (payload.email !== undefined) {
      student.email = payload.email.trim() || null;
    }
    student.status = "ACTIVE";
    const temp = `Ichi@${Math.random().toString(36).slice(-6)}`;
    keycloakPasswordByStudent.set(id, temp);
    pushHistory(id, "RETRY_USER_PROVISIONING", "Thử lại tạo tài khoản Keycloak");
    return simulateLatency(student);
  },

  async remove(id: string): Promise<void> {
    const index = students.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new ApiError({ code: "STUDENT_NOT_FOUND", message: "Không tìm thấy học sinh.", status: 404 });
    }
    students.splice(index, 1);
    historyByStudent.delete(id);
    keycloakPasswordByStudent.delete(id);
    return simulateLatency(undefined);
  },

  async setLocked(id: string, locked: boolean): Promise<Student> {
    const student = requireStudent(id);
    student.status = locked ? "LOCKED" : "ACTIVE";
    pushHistory(id, locked ? "LOCK_ACCOUNT" : "UNLOCK_ACCOUNT");
    return simulateLatency(student);
  },

  async changeClass(id: string, classId: string): Promise<Student> {
    const student = requireStudent(id);
    const klass = mockClasses.find((c) => c.id === classId);
    student.classId = classId;
    student.className = klass?.name ?? "";
    pushHistory(id, "CHANGE_CLASS", `Chuyển sang lớp ${klass?.name ?? classId}`);
    return simulateLatency(student);
  },

  async changeSchool(id: string, schoolId: string, classId: string): Promise<Student> {
    const student = requireStudent(id);
    const school = mockSchools.find((s) => s.id === schoolId);
    const klass = mockClasses.find((c) => c.id === classId);
    student.schoolId = schoolId;
    student.schoolName = school?.name ?? "";
    student.classId = classId;
    student.className = klass?.name ?? "";
    pushHistory(id, "CHANGE_SCHOOL", `Chuyển sang ${school?.name ?? schoolId}`);
    return simulateLatency(student);
  },

  async history(id: string): Promise<StudentHistoryEntry[]> {
    requireStudent(id);
    return simulateLatency(historyByStudent.get(id) ?? []);
  },

  async getCredentials(id: string): Promise<StoredCredentials> {
    requireStudent(id);
    return simulateLatency({
      keycloakPassword: keycloakPasswordByStudent.get(id) ?? null,
      googleWorkspacePassword: getMockGoogleWorkspacePassword(id),
    });
  },
};
