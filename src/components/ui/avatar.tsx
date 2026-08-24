import { cn } from "@/lib/cn";

function initialsFrom(name: string | undefined | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] ?? "";
  const first = parts[0] ?? "";
  return `${first.charAt(0)}${parts.length > 1 ? last.charAt(0) : ""}`.toUpperCase();
}

export function Avatar({
  name,
  src,
  size = "md",
  className,
}: {
  name: string | undefined | null;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizeClasses = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-14 text-lg" }[size];

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name ?? ""} className={cn("rounded-full object-cover", sizeClasses, className)} />;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700",
        sizeClasses,
        className,
      )}
      aria-hidden="true"
    >
      {initialsFrom(name)}
    </span>
  );
}
