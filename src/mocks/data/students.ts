import type { Student } from "@/types/student";
import { mockClasses } from "./classes";
import { mockSchools } from "./schools";

const FAMILY_NAMES = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Huỳnh", "Vũ", "Đặng", "Bùi", "Đỗ"];
const MIDDLE_NAMES = ["Văn", "Thị", "Hữu", "Ngọc", "Minh", "Gia", "Thanh", "Bảo"];
const GIVEN_NAMES = ["An", "Bình", "Chi", "Dũng", "Hà", "Khang", "Linh", "Mai", "Nam", "Phúc", "Quân", "Trang", "Yến", "Vy"];

function buildName(seed: number) {
  const family = FAMILY_NAMES[seed % FAMILY_NAMES.length];
  const middle = MIDDLE_NAMES[(seed * 3) % MIDDLE_NAMES.length];
  const given = GIVEN_NAMES[(seed * 7) % GIVEN_NAMES.length];
  return `${family} ${middle} ${given}`;
}

function buildStudents(): Student[] {
  const students: Student[] = [];
  let seq = 1;

  for (const klass of mockClasses) {
    const school = mockSchools.find((s) => s.id === klass.schoolId)!;
    for (let i = 0; i < klass.studentCount; i++) {
      const seed = seq;
      const studentCode = `HS${String(100000 + seq).padStart(6, "0")}`;
      students.push({
        id: `student-${seq}`,
        studentCode,
        displayName: buildName(seed),
        username: studentCode,
        email: seed % 3 === 0 ? null : `${studentCode.toLowerCase()}@demo.ichi.edu.vn`,
        dateOfBirth: `${2013 + (seed % 4)}-0${(seed % 9) + 1}-1${seed % 9}`,
        gender: seed % 2 === 0 ? "MALE" : "FEMALE",
        schoolId: school.id,
        schoolName: school.name,
        classId: klass.id,
        className: klass.name,
        parentName: `${buildName(seed + 50)}`,
        parentPhone: `09${String(10000000 + seed).slice(0, 8)}`,
        status: seed % 11 === 0 ? "LOCKED" : "ACTIVE",
        currentLesson: "Sáng tạo hình ảnh bằng AI",
        progress: (seed * 13) % 100,
        createdAt: "2026-08-01T00:00:00.000Z",
      });
      seq += 1;
    }
  }

  // Guaranteed demo record referenced in the acceptance flow (section 100).
  students[0] = {
    ...students[0],
    id: "student-demo",
    studentCode: "HS000123",
    displayName: "Nguyễn Văn An",
    username: "HS000123",
    email: "nguyen.van.an@demo.ichi.edu.vn",
    schoolId: "school-1",
    schoolName: "Trường Tiểu học ABC",
    classId: "class-1",
    className: "Lớp 3A",
    status: "ACTIVE",
    progress: 65,
  };

  return students;
}

export const mockStudents: Student[] = buildStudents();
