import { cn } from "@/lib/cn";

export function ProgressBar({
  value,
  className,
  showLabel,
}: {
  value: number;
  className?: string;
  showLabel?: boolean;
}) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${clamped}%` }} />
      </div>
      {showLabel && <span className="w-10 shrink-0 text-right text-xs font-medium text-slate-500">{clamped}%</span>}
    </div>
  );
}
