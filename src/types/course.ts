export type CourseStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface Course {
  id: string;
  title: string;
  program: string;
  lessonCount: number;
  progress: number;
  status: CourseStatus;
  coverUrl?: string;
}

export interface ContinueLearningItem {
  courseId: string;
  courseTitle: string;
  program: string;
  progress: number;
  lessonTitle: string;
}
