import Link from "next/link";
import { BookOpen } from "lucide-react";
import { ProgressBar } from "@/components/data-display/progress-bar";
import { StatusBadge } from "@/components/ui/badge";
import { COURSE_STATUS_MAP } from "@/lib/status";
import type { Course } from "@/types/course";

export function CourseCard({ course }: { course: Course }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <BookOpen className="size-5" aria-hidden="true" />
        </span>
        <StatusBadge map={COURSE_STATUS_MAP} status={course.status} />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-400">{course.program}</p>
        <h3 className="text-sm font-semibold text-slate-900">{course.title}</h3>
        <p className="mt-0.5 text-xs text-slate-500">{course.lessonCount} bài học</p>
      </div>
      <ProgressBar value={course.progress} showLabel />
      <Link
        href={`/student/courses/${course.id}`}
        className="mt-1 inline-flex h-9 items-center justify-center rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-500"
      >
        {course.status === "NOT_STARTED" ? "Bắt đầu học" : "Tiếp tục học"}
      </Link>
    </div>
  );
}
