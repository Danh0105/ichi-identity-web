import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <FileQuestion className="size-8" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-semibold text-indigo-600">ICHI SKILL</p>
        <h1 className="mt-1 text-lg font-semibold text-slate-900">Không tìm thấy trang</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Trang bạn tìm không tồn tại hoặc đã được di chuyển.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
