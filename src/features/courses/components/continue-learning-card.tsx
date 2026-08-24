import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ProgressBar } from "@/components/data-display/progress-bar";
import type { ContinueLearningItem } from "@/types/course";

export function ContinueLearningCard({ item }: { item: ContinueLearningItem }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <Sparkles className="size-6" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-medium text-indigo-600">{item.program}</p>
          <h3 className="text-base font-semibold text-slate-900">{item.lessonTitle}</h3>
          <div className="mt-2 w-48 sm:w-56">
            <ProgressBar value={item.progress} showLabel />
          </div>
        </div>
      </div>
      <Link
        href={`/student/courses/${item.courseId}`}
        className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500"
      >
        Tiếp tục
      </Link>
    </div>
  );
}
