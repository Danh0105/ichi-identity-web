import { Loader2 } from "lucide-react";

export function FullPageLoader({ label = "Đang tải..." }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-400" role="status" aria-live="polite">
      <Loader2 className="size-8 animate-spin text-indigo-500" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
