"use client";

import Link from "next/link";
import { ArrowRight, School, Users, UsersRound, ShieldCheck, AlertTriangle, Lock } from "lucide-react";
import { StatCard } from "@/components/data-display/stat-card";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useSchools } from "@/features/schools/hooks";
import { useStudents } from "@/features/students/hooks";
import { useTeachers } from "@/features/teachers/hooks";
import { useAuditLogs } from "@/features/audit/hooks";
import { useGoogleWorkspaceStats } from "@/features/integrations/google-workspace/hooks";
import { useSsoStatus } from "@/features/integrations/sso/hooks";
import { isIchiAdmin } from "@/lib/permissions";
import { formatDateTime } from "@/lib/date";
import { EmptyState } from "@/components/feedback/empty-state";

export default function AdminDashboardPage() {
  const { user } = useCurrentUser();
  const isAdmin = isIchiAdmin(user?.roles);
  const schoolId = !isAdmin ? user?.schools[0]?.id : undefined;

  const schools = useSchools();
  const students = useStudents({ schoolId, limit: 1 });
  const teachers = useTeachers({ schoolId, limit: 1 });
  const auditLogs = useAuditLogs({ limit: 5 });

  const googleWorkspaceStats = useGoogleWorkspaceStats({ enabled: isAdmin });
  const ssoStatus = useSsoStatus({ enabled: isAdmin });

  const visibleSchools = isAdmin ? schools.data : (schools.data ?? []).filter((s) => s.id === schoolId);
  const activeStudents = students.data?.items.filter((s) => s.status === "ACTIVE").length ?? 0;
  const failedProvisioning = students.data?.items.filter((s) => s.status === "FAILED").length ?? 0;
  const lockedAccounts = students.data?.items.filter((s) => s.status === "LOCKED").length ?? 0;
  const gwFailed = googleWorkspaceStats.data?.failed ?? 0;
  const gwActive = googleWorkspaceStats.data?.active ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Xin chào, {user?.displayName ?? "quản trị viên"} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isAdmin ? "Toàn bộ hệ thống ICHI SKILL" : visibleSchools?.[0]?.name}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Tổng trường" value={visibleSchools?.length ?? "—"} icon={School} />
        <StatCard label="Tổng học sinh" value={students.data?.total ?? "—"} icon={Users} />
        <StatCard label="Tổng giáo viên" value={teachers.data?.total ?? "—"} icon={UsersRound} />
        <StatCard label="Tài khoản hoạt động" value={activeStudents} icon={ShieldCheck} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <StatCard label="Provisioning thất bại" value={failedProvisioning} icon={AlertTriangle} tone="danger" />
        <StatCard label="Tài khoản bị khóa" value={lockedAccounts} icon={Lock} tone="warning" />
      </div>

      {isAdmin && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            href="/admin/integrations/google-workspace"
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">Google Workspace</p>
              <p className="mt-1 text-sm text-slate-500">
                <span className={gwFailed > 0 ? "font-semibold text-rose-600" : ""}>{gwFailed} thất bại</span>
                {" · "}
                {gwActive} hoạt động
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600">
              Xem chi tiết
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin/integrations/sso"
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-300 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">ICHI Account SSO</p>
              <p className="mt-1 text-sm text-slate-500">
                {!ssoStatus.data?.enabled ? (
                  "Đã tắt"
                ) : (
                  <>
                    <span className={ssoStatus.data.configured ? "text-emerald-600" : "font-semibold text-amber-600"}>
                      {ssoStatus.data.configured ? "Đã cấu hình" : "Thiếu cấu hình"}
                    </span>
                    {" · "}
                    {ssoStatus.data.samlReachable ? "Keycloak sẵn sàng" : "Không kết nối được"}
                  </>
                )}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600">
              Xem chi tiết
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Hoạt động gần đây</h2>
          <Link href="/admin/audit-logs" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>
        {auditLogs.data && auditLogs.data.items.length === 0 && <EmptyState title="Chưa có hoạt động" />}
        {auditLogs.data && auditLogs.data.items.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {auditLogs.data.items.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <div>
                  <span className="font-medium text-slate-800">{log.actor}</span>{" "}
                  <span className="text-slate-500">{log.action}</span>{" "}
                  <span className="text-slate-800">{log.entity}</span>
                </div>
                <span className="shrink-0 text-xs text-slate-400">{formatDateTime(log.time)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
