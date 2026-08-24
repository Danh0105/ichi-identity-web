import type { School } from "@/types/school";

export const mockSchools: School[] = [
  {
    id: "school-1",
    code: "SCH001",
    name: "Trường Tiểu học ABC",
    address: "12 Nguyễn Trãi, Quận Thanh Xuân, Hà Nội",
    status: "ACTIVE",
    studentCount: 24,
    teacherCount: 3,
    classCount: 2,
    googleOrgUnitPath: "/Students/SCH001",
    createdAt: "2024-08-01T00:00:00.000Z",
  },
  {
    id: "school-2",
    code: "SCH002",
    name: "Trường THCS XYZ",
    address: "45 Lê Lợi, Quận Hải Châu, Đà Nẵng",
    status: "ACTIVE",
    studentCount: 19,
    teacherCount: 3,
    classCount: 2,
    googleOrgUnitPath: "/Students/SCH002",
    createdAt: "2024-08-01T00:00:00.000Z",
  },
];
