import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function AccessDenied({
  title = "Không có quyền truy cập",
  description = "Bạn không có quyền truy cập nội dung này.",
  homeHref = "/",
}: {
  title?: string;
  description?: string;
  homeHref?: string;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
        <ShieldAlert className="size-8" aria-hidden="true" />
      </div>
      <div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      </div>
      <Link
        href={homeHref}
        className="mt-2 inline-flex h-9 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
