"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertOctagon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        <AlertOctagon className="size-8" aria-hidden="true" />
      </div>
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Đã xảy ra lỗi</h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Đã có sự cố khi tải trang này. Vui lòng thử lại.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => router.push("/")}>
          Về trang chủ
        </Button>
        <Button onClick={reset}>Thử lại</Button>
      </div>
    </div>
  );
}
