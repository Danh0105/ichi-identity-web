import { mockAuditLogs } from "@/mocks/data/audit-logs";
import { paginate, simulateLatency } from "@/mocks/simulate";
import type { AuditLog, AuditLogFilters } from "@/types/audit";
import type { PaginatedData } from "@/types/api";

export const auditMockHandlers = {
  async list(filters: AuditLogFilters): Promise<PaginatedData<AuditLog>> {
    let result = mockAuditLogs;
    if (filters.actor) {
      const term = filters.actor.toLowerCase();
      result = result.filter((log) => log.actor.toLowerCase().includes(term));
    }
    if (filters.action) result = result.filter((log) => log.action === filters.action);
    if (filters.schoolId) {
      result = result.filter((log) => log.schoolName === filters.schoolId);
    }
    return simulateLatency(paginate(result, filters));
  },
};
