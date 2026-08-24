"use client";

import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { StatusBadge } from "@/components/ui/badge";
import { COURSE_STATUS_MAP } from "@/lib/status";
import { useCourse } from "@/features/courses/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { isApiError, toUserMessage } from "@/services/api/api-error";

export function CourseDetailView({ courseId }: { courseId: string }) {
  const course = useCourse(courseId);

  if (course.isLoading) return <SkeletonCard />;

  if (course.isError) {
    if (isApiError(course.error) && course.error.status === 404) {
      return <NotFoundState title="Không tìm thấy khóa học" backHref="/student/courses" />;
    }
    return <ErrorState description={toUserMessage(course.error)} onRetry={course.refetch} />;
  }

  const data = course.data!;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={data.title}
        description={data.program}
        breadcrumb={[
          { label: "Khóa học của em", href: "/student/courses" },
          { label: data.title },
        ]}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">{data.lessonCount} bài học</span>
          <StatusBadge map={COURSE_STATUS_MAP} status={data.status} />
        </div>
        <div className="mt-3">
          <ProgressBar value={data.progress} showLabel />
        </div>
      </div>

      <EmptyState
        title="Danh sách bài học đang được cập nhật"
        description="Nội dung chi tiết từng bài học sẽ hiển thị khi hệ thống khóa học sẵn sàng."
      />
    </div>
  );
}
