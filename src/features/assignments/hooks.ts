"use client";

import { useQuery } from "@tanstack/react-query";
import { assignmentService } from "@/services/api/assignment.service";

// TODO(Learning Progress / Phase 2): /assignments/mine and /achievements/mine
// don't exist on the backend yet (out of Phase 1 scope). Disabled + stubbed with
// empty data so these render their empty states instead of hitting the API and
// logging 404s. Remove `enabled: false` and `initialData` once the backend adds
// these endpoints.

export function useMyAssignments() {
  return useQuery({
    queryKey: ["assignments", "mine"],
    queryFn: assignmentService.listMine,
    enabled: false,
    initialData: [],
  });
}

export function useMyAchievements() {
  return useQuery({
    queryKey: ["achievements", "mine"],
    queryFn: assignmentService.getAchievementSummary,
    enabled: false,
    initialData: { totalScore: 0, badges: [], certificates: [], products: [] },
  });
}
