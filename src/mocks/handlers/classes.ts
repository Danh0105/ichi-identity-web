import { mockClasses } from "@/mocks/data/classes";
import { mockSchools } from "@/mocks/data/schools";
import { mockAcademicYears } from "@/mocks/data/academic-years";
import { simulateLatency, nextMockId } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type { SchoolClass, ClassFormValues } from "@/types/class";

const classes = [...mockClasses];

function generateClassCode(): string {
  const highestNumber = classes.reduce((highest, klass) => {
    const match = /^LOP(\d+)$/.exec(klass.code);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return `LOP${String(highestNumber + 1).padStart(6, "0")}`;
}

function requireClass(id: string): SchoolClass {
  const klass = classes.find((c) => c.id === id);
  if (!klass) {
    throw new ApiError({ code: "CLASS_NOT_FOUND", message: "Không tìm thấy lớp học.", status: 404 });
  }
  return klass;
}

export const classMockHandlers = {
  async list(filters: { schoolId?: string; academicYearId?: string; grade?: string }): Promise<SchoolClass[]> {
    let result = classes;
    if (filters.schoolId) result = result.filter((c) => c.schoolId === filters.schoolId);
    if (filters.academicYearId) result = result.filter((c) => c.academicYearId === filters.academicYearId);
    if (filters.grade) result = result.filter((c) => String(c.grade) === filters.grade);
    return simulateLatency(result);
  },
  async get(id: string): Promise<SchoolClass> {
    return simulateLatency(requireClass(id));
  },
  async create(values: ClassFormValues): Promise<SchoolClass> {
    const school = mockSchools.find((s) => s.id === values.schoolId);
    const academicYear = mockAcademicYears.find((y) => y.id === values.academicYearId);
    const klass: SchoolClass = {
      id: nextMockId("class"),
      schoolId: values.schoolId,
      academicYearId: values.academicYearId,
      code: generateClassCode(),
      name: values.name,
      grade: values.grade,
      status: values.status ?? "ACTIVE",
      schoolName: school?.name ?? "",
      academicYear: academicYear?.name ?? "",
      studentCount: 0,
      progress: 0,
      // Mirrors the real backend: null until the async OU-ensure job succeeds.
      googleOrgUnitPath: null,
    };
    classes.unshift(klass);
    return simulateLatency(klass);
  },
  async update(id: string, values: Partial<ClassFormValues>): Promise<SchoolClass> {
    const klass = requireClass(id);
    Object.assign(klass, values);
    return simulateLatency(klass);
  },
};
