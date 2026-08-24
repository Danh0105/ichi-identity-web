"use client";

import Link from "next/link";
import { GraduationCap, Users, ClipboardList, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/data-display/stat-card";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useMyClasses } from "@/features/classes/hooks";
import { useMyAssignments } from "@/features/assignments/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";

export default function TeacherDashboardPage() {
  const { user } = useCurrentUser();
  const classes = useMyClasses();
  const assignments = useMyAssignments();

  const totalStudents = (classes.data ?? []).reduce((sum, c) => sum + c.studentCount, 0);
  const avgProgress = classes.data && classes.data.length > 0
    ? Math.round(classes.data.reduce((sum, c) => sum + c.progress, 0) / classes.data.length)
    : 0;
  const pendingAssignments = (assignments.data ?? []).filter((a) => a.status !== "COMPLETED").length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Xin chào, {user?.displayName ?? "thầy/cô"} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500">{user?.schools[0]?.name}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Số lớp" value={classes.data?.length ?? "—"} icon={GraduationCap} />
        <StatCard label="Tổng học sinh" value={totalStudents} icon={Users} />
        <StatCard label="Bài tập cần chấm" value={pendingAssignments} icon={ClipboardList} tone="warning" />
        <StatCard label="Tiến độ trung bình" value={`${avgProgress}%`} icon={TrendingUp} />
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Các lớp gần đây</h2>
          <Link href="/teacher/classes" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>

        {classes.isLoading && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {classes.data && classes.data.length === 0 && <EmptyState title="Chưa có lớp học" />}

        {classes.data && classes.data.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classes.data.map((klass) => (
              <Link
                key={klass.id}
                href={`/teacher/classes/${klass.id}`}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{klass.name}</p>
                  <span className="text-xs text-slate-500">{klass.studentCount} học sinh</span>
                </div>
                <ProgressBar value={klass.progress} showLabel />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
