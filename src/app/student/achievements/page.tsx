"use client";

import { Award, Medal, Package, Star } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/data-display/stat-card";
import { useMyAchievements } from "@/features/assignments/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { formatDate } from "@/lib/date";
import { toUserMessage } from "@/services/api/api-error";
import type { Achievement } from "@/types/assignment";

function AchievementGroup({ title, icon: Icon, items }: { title: string; icon: typeof Medal; items: Achievement[] }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
        <Icon className="size-4.5 text-indigo-600" aria-hidden="true" />
        {title}
      </h2>
      {items.length === 0 ? (
        <EmptyState title={`Chưa có ${title.toLowerCase()}`} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-500">
                <Icon className="size-6" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{formatDate(item.earnedAt)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function StudentAchievementsPage() {
  const achievements = useMyAchievements();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Thành tích" description="Điểm số, huy hiệu, chứng chỉ và sản phẩm học tập của em." />

      {achievements.isLoading && <SkeletonCard />}
      {achievements.isError && (
        <ErrorState description={toUserMessage(achievements.error)} onRetry={achievements.refetch} />
      )}

      {achievements.data && (
        <>
          <StatCard label="Tổng điểm" value={achievements.data.totalScore} icon={Star} />
          <AchievementGroup title="Huy hiệu" icon={Medal} items={achievements.data.badges} />
          <AchievementGroup title="Chứng chỉ" icon={Award} items={achievements.data.certificates} />
          <AchievementGroup title="Sản phẩm" icon={Package} items={achievements.data.products} />
        </>
      )}
    </div>
  );
}
