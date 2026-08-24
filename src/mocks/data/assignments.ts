import type { Assignment, AchievementSummary } from "@/types/assignment";

export const mockAssignments: Assignment[] = [
  {
    id: "assign-1",
    title: "Vẽ tranh cùng AI",
    courseTitle: "Chương trình AI lớp 3",
    deadline: "2026-08-25T00:00:00.000Z",
    status: "TODO",
  },
  {
    id: "assign-2",
    title: "Bài tập vòng lặp Scratch",
    courseTitle: "Lập trình Scratch cơ bản",
    deadline: "2026-08-20T00:00:00.000Z",
    status: "IN_PROGRESS",
  },
  {
    id: "assign-3",
    title: "Giới thiệu bản thân bằng tiếng Anh",
    courseTitle: "Tiếng Anh giao tiếp",
    deadline: "2026-08-10T00:00:00.000Z",
    status: "COMPLETED",
    score: 9,
  },
];

export const mockAchievementSummary: AchievementSummary = {
  totalScore: 850,
  badges: [
    { id: "badge-1", type: "BADGE", title: "Người khám phá AI", earnedAt: "2026-07-01T00:00:00.000Z" },
    { id: "badge-2", type: "BADGE", title: "Lập trình viên nhí", earnedAt: "2026-07-15T00:00:00.000Z" },
  ],
  certificates: [
    { id: "cert-1", type: "CERTIFICATE", title: "Hoàn thành Scratch cơ bản", earnedAt: "2026-07-20T00:00:00.000Z" },
  ],
  products: [
    { id: "product-1", type: "PRODUCT", title: "Tranh vẽ AI: Khu vườn mùa hè", earnedAt: "2026-08-05T00:00:00.000Z" },
  ],
};
