"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
        <h1 className="text-lg font-semibold text-slate-900">Đã xảy ra lỗi</h1>
        <p className="max-w-sm text-sm text-slate-500">
          Ứng dụng gặp sự cố không mong muốn. Vui lòng thử lại.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Thử lại
        </button>
      </body>
    </html>
  );
}
