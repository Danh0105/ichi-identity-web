import { apiClient } from "./client";
import { env } from "@/config/env";
import { auditMockHandlers } from "@/mocks/handlers/audit";
import type { AuditLog, AuditLogFilters } from "@/types/audit";
import type { PaginatedData } from "@/types/api";

export const auditService = {
  list(filters: AuditLogFilters): Promise<PaginatedData<AuditLog>> {
    if (env.useMockApi) return auditMockHandlers.list(filters);
    return apiClient.getPaginated<AuditLog>("/audit-logs", { query: { ...filters } });
  },
};
