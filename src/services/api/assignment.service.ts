import { apiClient } from "./client";
import { env } from "@/config/env";
import { assignmentMockHandlers } from "@/mocks/handlers/assignments";
import type { Assignment, AchievementSummary } from "@/types/assignment";

export const assignmentService = {
  listMine(): Promise<Assignment[]> {
    if (env.useMockApi) return assignmentMockHandlers.listMine();
    return apiClient.get<Assignment[]>("/assignments/mine");
  },
  getAchievementSummary(): Promise<AchievementSummary> {
    if (env.useMockApi) return assignmentMockHandlers.getAchievementSummary();
    return apiClient.get<AchievementSummary>("/achievements/mine");
  },
};
