"use client";

import { useQuery } from "@tanstack/react-query";
import { googleWorkspaceService } from "@/services/api/google-workspace.service";

const googleWorkspaceIntegrationKeys = {
  status: ["integrations", "google-workspace", "status"] as const,
  stats: ["integrations", "google-workspace", "stats"] as const,
};

/** Roles: ICHI_ADMIN only. */
export function useGoogleWorkspaceStatus() {
  return useQuery({
    queryKey: googleWorkspaceIntegrationKeys.status,
    queryFn: googleWorkspaceService.getStatus,
  });
}

/** Roles: ICHI_ADMIN (system-wide), SCHOOL_ADMIN (own school, enforced by backend). */
export function useGoogleWorkspaceStats(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: googleWorkspaceIntegrationKeys.stats,
    queryFn: googleWorkspaceService.getStats,
    enabled: options.enabled ?? true,
  });
}
