"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { DataTable, type DataTableColumn } from "@/components/data-display/data-table";
import { Pagination } from "@/components/ui/pagination";
import { useQueryParams } from "@/hooks/use-query-params";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAuditLogs } from "@/features/audit/hooks";
import { useSchools } from "@/features/schools/hooks";
import { formatDateTime } from "@/lib/date";
import type { AuditLog } from "@/types/audit";

const ACTION_OPTIONS = [
  { value: "RESET_PASSWORD", label: "Đặt lại mật khẩu" },
  { value: "LOCK_ACCOUNT", label: "Khóa tài khoản" },
  { value: "CHANGE_CLASS", label: "Chuyển lớp" },
  { value: "CHANGE_SCHOOL", label: "Chuyển trường" },
  { value: "IMPORT_STUDENTS", label: "Import học sinh" },
];

const columns: DataTableColumn<AuditLog>[] = [
  { key: "time", header: "Thời gian", render: (log) => formatDateTime(log.time) },
  { key: "actor", header: "Người thực hiện", render: (log) => log.actor },
  { key: "action", header: "Hành động", render: (log) => log.action },
  { key: "entity", header: "Đối tượng", render: (log) => log.entity },
  { key: "schoolName", header: "Trường", render: (log) => log.schoolName ?? "—" },
  { key: "ip", header: "IP", render: (log) => log.ip },
];

export default function AdminAuditLogsPage() {
  const [params, setParams] = useQueryParams({ page: "1", actor: "", action: "", schoolId: "" });
  const [actorInput, setActorInput] = useState(params.actor);
  const debouncedActor = useDebouncedValue(actorInput);
  const schools = useSchools();

  useEffect(() => {
    setParams({ actor: debouncedActor, page: "1" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedActor]);

  const auditLogs = useAuditLogs({
    actor: params.actor || undefined,
    action: params.action || undefined,
    schoolId: params.schoolId || undefined,
    page: Number(params.page),
    limit: 10,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Audit Logs" description="Nhật ký hoạt động của hệ thống (chỉ đọc)." />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={actorInput} onChange={setActorInput} placeholder="Tìm theo người thực hiện..." className="sm:max-w-xs" />
        <Select
          value={params.action}
          onChange={(e) => setParams({ action: e.target.value, page: "1" })}
          options={ACTION_OPTIONS}
          placeholder="Tất cả hành động"
          className="sm:max-w-[220px]"
        />
        <Select
          value={params.schoolId}
          onChange={(e) => setParams({ schoolId: e.target.value, page: "1" })}
          options={(schools.data ?? []).map((s) => ({ value: s.name, label: s.name }))}
          placeholder="Tất cả trường"
          className="sm:max-w-[220px]"
        />
      </div>

      <DataTable columns={columns} data={auditLogs.data?.items ?? []} rowKey={(log) => log.id} isLoading={auditLogs.isLoading} emptyTitle="Chưa có nhật ký" />

      {auditLogs.data && (
        <Pagination page={auditLogs.data.page} totalPages={auditLogs.data.totalPages} onPageChange={(page) => setParams({ page: String(page) })} />
      )}
    </div>
  );
}
