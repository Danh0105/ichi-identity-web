import type { AuditLog } from "@/types/audit";

export const mockAuditLogs: AuditLog[] = [
  {
    id: "audit-1",
    time: "2026-08-19T02:12:00.000Z",
    actor: "admin.ichi",
    action: "RESET_PASSWORD",
    entity: "Student HS000123",
    schoolName: "Trường Tiểu học ABC",
    ip: "203.113.10.5",
  },
  {
    id: "audit-2",
    time: "2026-08-18T08:40:00.000Z",
    actor: "school.admin.abc",
    action: "CHANGE_CLASS",
    entity: "Student HS000456",
    schoolName: "Trường Tiểu học ABC",
    ip: "203.113.10.9",
  },
  {
    id: "audit-3",
    time: "2026-08-17T14:05:00.000Z",
    actor: "admin.ichi",
    action: "LOCK_ACCOUNT",
    entity: "Teacher GV000004",
    schoolName: "Trường THCS XYZ",
    ip: "203.113.10.5",
  },
  {
    id: "audit-4",
    time: "2026-08-16T09:30:00.000Z",
    actor: "school.admin.xyz",
    action: "IMPORT_STUDENTS",
    entity: "Import job #482",
    schoolName: "Trường THCS XYZ",
    ip: "203.113.10.20",
  },
];
