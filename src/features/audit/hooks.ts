"use client";

import { useQuery } from "@tanstack/react-query";
import { auditService } from "@/services/api/audit.service";
import type { AuditLogFilters } from "@/types/audit";

export function useAuditLogs(filters: AuditLogFilters) {
  return useQuery({
    queryKey: ["audit-logs", filters],
    queryFn: () => auditService.list(filters),
    placeholderData: (previous) => previous,
  });
}
