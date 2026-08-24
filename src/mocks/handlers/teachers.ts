import { mockTeachers } from "@/mocks/data/teachers";
import { mockSchools } from "@/mocks/data/schools";
import { mockClasses } from "@/mocks/data/classes";
import { simulateLatency, paginate, nextMockId } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type { Teacher, TeacherFormValues } from "@/types/teacher";
import type { PaginatedData, PaginationParams } from "@/types/api";

const teachers = [...mockTeachers];

function generateTeacherCode(): string {
  const highestNumber = teachers.reduce((highest, teacher) => {
    const match = /^GV(\d+)$/.exec(teacher.teacherCode);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return `GV${String(highestNumber + 1).padStart(6, "0")}`;
}

function requireTeacher(id: string): Teacher {
  const teacher = teachers.find((t) => t.id === id);
  if (!teacher) {
    throw new ApiError({ code: "TEACHER_NOT_FOUND", message: "Không tìm thấy giáo viên.", status: 404 });
  }
  return teacher;
}

export const teacherMockHandlers = {
  async list(filters: { search?: string; schoolId?: string } & PaginationParams): Promise<PaginatedData<Teacher>> {
    let result = teachers;
    if (filters.search) {
      const term = filters.search.trim().toLowerCase();
      result = result.filter(
        (t) => t.displayName.toLowerCase().includes(term) || t.teacherCode.toLowerCase().includes(term),
      );
    }
    if (filters.schoolId) result = result.filter((t) => t.schoolId === filters.schoolId);
    return simulateLatency(paginate(result, filters));
  },
  async get(id: string): Promise<Teacher> {
    return simulateLatency(requireTeacher(id));
  },
  async create(values: TeacherFormValues): Promise<Teacher> {
    const school = mockSchools.find((s) => s.id === values.schoolId);
    const teacherCode = generateTeacherCode();
    const teacher: Teacher = {
      id: nextMockId("teacher"),
      teacherCode,
      displayName: values.displayName,
      username: teacherCode,
      email: values.email,
      phone: values.phone,
      schoolId: values.schoolId,
      schoolName: school?.name ?? "",
      classes: mockClasses.filter((c) => values.classIds.includes(c.id)).map((c) => ({ id: c.id, name: c.name })),
      status: "PROVISIONING",
      createdAt: new Date().toISOString(),
    };
    teachers.unshift(teacher);
    return simulateLatency(teacher);
  },
  async update(id: string, values: Partial<TeacherFormValues>): Promise<Teacher> {
    const teacher = requireTeacher(id);
    if (values.classIds) {
      teacher.classes = mockClasses.filter((c) => values.classIds!.includes(c.id)).map((c) => ({ id: c.id, name: c.name }));
    }
    Object.assign(teacher, { ...values, classIds: undefined });
    return simulateLatency(teacher);
  },
  async setLocked(id: string, locked: boolean): Promise<Teacher> {
    const teacher = requireTeacher(id);
    teacher.status = locked ? "LOCKED" : "ACTIVE";
    return simulateLatency(teacher);
  },
};
