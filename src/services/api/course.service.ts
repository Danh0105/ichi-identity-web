import { apiClient } from "./client";
import { env } from "@/config/env";
import { courseMockHandlers } from "@/mocks/handlers/courses";
import type { Course, ContinueLearningItem } from "@/types/course";

export const courseService = {
  list(): Promise<Course[]> {
    if (env.useMockApi) return courseMockHandlers.list();
    return apiClient.get<Course[]>("/courses");
  },
  listMyCourses(): Promise<Course[]> {
    if (env.useMockApi) return courseMockHandlers.listMyCourses();
    return apiClient.get<Course[]>("/courses/mine");
  },
  getContinueLearning(): Promise<ContinueLearningItem | null> {
    if (env.useMockApi) return courseMockHandlers.getContinueLearning();
    return apiClient.get<ContinueLearningItem | null>("/courses/continue-learning");
  },
  getCourse(id: string): Promise<Course> {
    if (env.useMockApi) return courseMockHandlers.getCourse(id);
    return apiClient.get<Course>(`/courses/${id}`);
  },
};
