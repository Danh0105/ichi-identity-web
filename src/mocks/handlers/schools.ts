import { mockSchools } from "@/mocks/data/schools";
import { simulateLatency, nextMockId } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type { School, SchoolFormValues, SchoolUpdateValues } from "@/types/school";

const schools = [...mockSchools];

function generateSchoolCode(): string {
  const highestNumber = schools.reduce((highest, school) => {
    const match = /^SCH(\d+)$/.exec(school.code);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return `SCH${String(highestNumber + 1).padStart(6, "0")}`;
}

function requireSchool(id: string): School {
  const school = schools.find((s) => s.id === id);
  if (!school) {
    throw new ApiError({ code: "SCHOOL_NOT_FOUND", message: "Không tìm thấy trường.", status: 404 });
  }
  return school;
}

export const schoolMockHandlers = {
  async list(): Promise<School[]> {
    return simulateLatency(schools);
  },
  async get(id: string): Promise<School> {
    return simulateLatency(requireSchool(id));
  },
  async create(values: SchoolFormValues): Promise<School> {
    const school: School = {
      id: nextMockId("school"),
      code: generateSchoolCode(),
      ...values,
      status: "ACTIVE",
      studentCount: 0,
      teacherCount: 0,
      classCount: 0,
      // Mirrors the real backend: null until the async OU-ensure job succeeds.
      googleOrgUnitPath: null,
      createdAt: new Date().toISOString(),
    };
    schools.unshift(school);
    return simulateLatency(school);
  },
  async update(id: string, values: Partial<SchoolUpdateValues>): Promise<School> {
    const school = requireSchool(id);
    Object.assign(school, values);
    return simulateLatency(school);
  },
};
