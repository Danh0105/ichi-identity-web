import { apiClient } from "./client";
import { env } from "@/config/env";
import { ssoMockHandlers } from "@/mocks/handlers/sso";
import type { SsoStatus } from "@/types/sso";

export const ssoService = {
  /** Roles: ICHI_ADMIN. Never returns secrets — Keycloak owns the signing key, there's nothing here to leak. */
  getStatus(): Promise<SsoStatus> {
    if (env.useMockApi) return ssoMockHandlers.getStatus();
    return apiClient.get<SsoStatus>("/sso/status");
  },
};
