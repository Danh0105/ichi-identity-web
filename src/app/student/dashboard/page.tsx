"use client";

import Link from "next/link";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useContinueLearning, useMyCourses } from "@/features/courses/hooks";
import { useMyApplications } from "@/features/applications/hooks";
import { useMyAssignments } from "@/features/assignments/hooks";
import { CourseCard } from "@/features/courses/components/course-card";
import { ContinueLearningCard } from "@/features/courses/components/continue-learning-card";
import { ApplicationCard } from "@/features/applications/components/application-card";
import { StatusBadge } from "@/components/ui/badge";
import { ASSIGNMENT_STATUS_MAP } from "@/lib/status";
import { formatDate } from "@/lib/date";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { toUserMessage } from "@/services/api/api-error";

export default function StudentDashboardPage() {
  const { user } = useCurrentUser();
  const continueLearning = useContinueLearning();
  const courses = useMyCourses();
  const applications = useMyApplications();
  const assignments = useMyAssignments();

  const school = user?.schools[0]?.name;
  const klass = user?.classes[0]?.name;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
          Xin chào, {user?.displayName ?? "bạn"} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {[school, klass].filter(Boolean).join(" · ") || "Chào mừng đến với ICHI SKILL"}
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-slate-900">Tiếp tục học</h2>
        {continueLearning.isLoading && <SkeletonCard />}
        {continueLearning.isError && (
          <ErrorState description={toUserMessage(continueLearning.error)} onRetry={continueLearning.refetch} />
        )}
        {continueLearning.data ? (
          <ContinueLearningCard item={continueLearning.data} />
        ) : (
          continueLearning.isSuccess && <EmptyState title="Chưa có bài học đang dở" />
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Khóa học của em</h2>
          <Link href="/student/courses" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>
        {courses.isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}
        {courses.isError && <ErrorState description={toUserMessage(courses.error)} onRetry={courses.refetch} />}
        {courses.data && courses.data.length === 0 && <EmptyState title="Chưa có khóa học" />}
        {courses.data && courses.data.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {courses.data.slice(0, 4).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Ứng dụng của em</h2>
          <Link href="/student/applications" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>
        {applications.isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}
        {applications.data && applications.data.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {applications.data.slice(0, 4).map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Bài tập</h2>
          <Link href="/student/assignments" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            Xem tất cả
          </Link>
        </div>
        {assignments.isLoading && <SkeletonCard />}
        {assignments.data && assignments.data.length === 0 && <EmptyState title="Chưa có bài tập" />}
        {assignments.data && assignments.data.length > 0 && (
          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {assignments.data.slice(0, 3).map((assignment) => (
              <div key={assignment.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <p className="text-sm font-medium text-slate-900">{assignment.title}</p>
                  <p className="text-xs text-slate-500">
                    {assignment.courseTitle} · Hạn {formatDate(assignment.deadline)}
                  </p>
                </div>
                <StatusBadge map={ASSIGNMENT_STATUS_MAP} status={assignment.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
