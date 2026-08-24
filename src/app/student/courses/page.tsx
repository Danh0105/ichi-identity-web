"use client";

import { PageHeader } from "@/components/ui/page-header";
import { CourseCard } from "@/features/courses/components/course-card";
import { useMyCourses } from "@/features/courses/hooks";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";

export default function StudentCoursesPage() {
  const courses = useMyCourses();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Khóa học của em" description="Danh sách các khóa học đã đăng ký." />

      {courses.isLoading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {courses.isError && <ErrorState description={toUserMessage(courses.error)} onRetry={courses.refetch} />}

      {courses.data && courses.data.length === 0 && (
        <EmptyState title="Chưa có khóa học" description="Em chưa được ghi danh vào khóa học nào." />
      )}

      {courses.data && courses.data.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {courses.data.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
