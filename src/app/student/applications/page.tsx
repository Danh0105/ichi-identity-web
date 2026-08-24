"use client";

import { PageHeader } from "@/components/ui/page-header";
import { ApplicationCard } from "@/features/applications/components/application-card";
import { useMyApplications } from "@/features/applications/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";

export default function StudentApplicationsPage() {
  const applications = useMyApplications();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Ứng dụng của em" description="Các ứng dụng học tập được nhà trường cấp quyền." />

      {applications.isLoading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {applications.isError && (
        <ErrorState description={toUserMessage(applications.error)} onRetry={applications.refetch} />
      )}

      {applications.data && applications.data.length === 0 && (
        <EmptyState title="Chưa có ứng dụng" description="Nhà trường chưa cấp quyền sử dụng ứng dụng nào." />
      )}

      {applications.data && applications.data.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {applications.data.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      )}
    </div>
  );
}
