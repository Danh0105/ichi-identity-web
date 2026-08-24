import type { Course, ContinueLearningItem } from "@/types/course";

export const mockCourses: Course[] = [
  {
    id: "course-ai-3",
    title: "Chương trình AI lớp 3",
    program: "AI lớp 3",
    lessonCount: 12,
    progress: 65,
    status: "IN_PROGRESS",
  },
  {
    id: "course-scratch-3",
    title: "Lập trình Scratch cơ bản",
    program: "Tin học lớp 3",
    lessonCount: 10,
    progress: 100,
    status: "COMPLETED",
  },
  {
    id: "course-english-3",
    title: "Tiếng Anh giao tiếp",
    program: "Tiếng Anh lớp 3",
    lessonCount: 16,
    progress: 0,
    status: "NOT_STARTED",
  },
];

export const mockContinueLearning: ContinueLearningItem = {
  courseId: "course-ai-3",
  courseTitle: "Sáng tạo hình ảnh bằng AI",
  program: "Chương trình AI lớp 3",
  progress: 65,
  lessonTitle: "Sáng tạo hình ảnh bằng AI",
};
