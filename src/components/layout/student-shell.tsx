"use client";

import { Logo } from "./logo";
import { SidebarNav } from "@/components/navigation/sidebar-nav";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { UserMenu } from "@/components/navigation/user-menu";
import { studentNavItems } from "@/config/nav";

const BOTTOM_NAV_ITEMS = studentNavItems.slice(0, 5);

export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="px-4 py-4">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav items={studentNavItems} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="ml-auto">
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-20 lg:px-8 lg:pb-6">{children}</main>
      </div>

      <BottomNav items={BOTTOM_NAV_ITEMS} />
    </div>
  );
}
