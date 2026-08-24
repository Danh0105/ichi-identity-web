import Image from "next/image";
import { cn } from "@/lib/cn";

type LogoProps = {
  suffix?: string;
  className?: string;
  variant?: "compact" | "full";
  preload?: boolean;
};

export function Logo({ suffix, className, variant = "compact", preload = false }: LogoProps) {
  if (variant === "full") {
    return (
      <span className={cn("inline-flex w-28 flex-col items-center", className)}>
        <Image
          src="/ichi-skill-logo.png"
          alt="ICHI SKILL"
          width={1122}
          height={1402}
          preload={preload}
          className="h-auto w-full"
        />
        {suffix && (
          <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-sky-700">
            {suffix}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5 font-semibold text-slate-900", className)}>
      <span className="relative size-10 shrink-0 overflow-hidden" aria-hidden="true">
        <Image
          src="/ichi-skill-logo.png"
          alt=""
          width={1122}
          height={1402}
          className="h-auto w-full"
        />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-extrabold tracking-tight text-sky-700">ICHI SKILL</span>
        {suffix && (
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-600">{suffix}</span>
        )}
      </span>
    </span>
  );
}
