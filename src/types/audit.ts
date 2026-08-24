export interface AuditLog {
  id: string;
  time: string;
  actor: string;
  action: string;
  entity: string;
  schoolName?: string;
  ip: string;
}

export interface AuditLogFilters {
  from?: string;
  to?: string;
  actor?: string;
  action?: string;
  schoolId?: string;
  page?: number;
  limit?: number;
}
