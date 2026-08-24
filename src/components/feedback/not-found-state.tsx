import Link from "next/link";
import { SearchX } from "lucide-react";

export function NotFoundState({
  title = "Không tìm thấy dữ liệu",
  description,
  backHref,
  backLabel = "Quay lại",
}: {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <SearchX className="size-6" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      </div>
      {backHref && (
        <Link
          href={backHref}
          className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {backLabel}
        </Link>
      )}
    </div>
  );
}
