"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./logo";
import { UserMenu } from "@/components/navigation/user-menu";
import { useAuth } from "@/features/auth/use-auth";
import { resolveHomePath } from "@/config/roles";

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const homeHref = resolveHomePath(currentUser?.roles ?? []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:px-8">
        <Link
          href={homeHref}
          className="flex items-center gap-1.5 rounded-lg p-1.5 text-sm text-slate-500 hover:bg-slate-100"
          aria-label="Về trang chủ"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <Logo />
        <div className="ml-auto">
          <UserMenu />
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 lg:px-0">{children}</main>
    </div>
  );
}
