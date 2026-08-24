"use client";

import { useQuery } from "@tanstack/react-query";
import { courseService } from "@/services/api/course.service";

export function useCourses(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["courses", "list"],
    queryFn: courseService.list,
    enabled: options.enabled ?? true,
  });
}

// TODO(Learning Progress / Phase 2): /courses/mine and /courses/continue-learning
// don't exist on the backend yet (out of Phase 1 scope). Disabled + stubbed with
// empty data so these render their empty states instead of hitting the API and
// logging 400s. Remove `enabled: false` and `initialData` once the backend adds
// these endpoints.

export function useMyCourses() {
  return useQuery({
    queryKey: ["courses", "mine"],
    queryFn: courseService.listMyCourses,
    enabled: false,
    initialData: [],
  });
}

export function useContinueLearning() {
  return useQuery({
    queryKey: ["courses", "continue-learning"],
    queryFn: courseService.getContinueLearning,
    enabled: false,
    initialData: null,
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: ["courses", id],
    queryFn: () => courseService.getCourse(id),
    enabled: !!id,
  });
}
