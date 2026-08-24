import { mockAssignments, mockAchievementSummary } from "@/mocks/data/assignments";
import { simulateLatency } from "@/mocks/simulate";
import type { Assignment, AchievementSummary } from "@/types/assignment";

export const assignmentMockHandlers = {
  async listMine(): Promise<Assignment[]> {
    return simulateLatency(mockAssignments);
  },
  async getAchievementSummary(): Promise<AchievementSummary> {
    return simulateLatency(mockAchievementSummary);
  },
};
