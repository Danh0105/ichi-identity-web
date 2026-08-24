import { mockCourses, mockContinueLearning } from "@/mocks/data/courses";
import { simulateLatency } from "@/mocks/simulate";
import { ApiError } from "@/services/api/api-error";
import type { Course, ContinueLearningItem } from "@/types/course";

export const courseMockHandlers = {
  async list(): Promise<Course[]> {
    return simulateLatency(mockCourses);
  },
  async listMyCourses(): Promise<Course[]> {
    return simulateLatency(mockCourses);
  },
  async getContinueLearning(): Promise<ContinueLearningItem | null> {
    return simulateLatency(mockContinueLearning);
  },
  async getCourse(id: string): Promise<Course> {
    const course = mockCourses.find((c) => c.id === id);
    if (!course) {
      throw new ApiError({ code: "COURSE_NOT_FOUND", message: "Không tìm thấy khóa học.", status: 404 });
    }
    return simulateLatency(course);
  },
};
