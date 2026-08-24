"use client";

import { useQuery } from "@tanstack/react-query";
import { ssoService } from "@/services/api/sso.service";

const ssoIntegrationKeys = {
  status: ["integrations", "sso", "status"] as const,
};

/** Roles: ICHI_ADMIN only. */
export function useSsoStatus(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ssoIntegrationKeys.status,
    queryFn: ssoService.getStatus,
    enabled: options.enabled ?? true,
  });
}
