"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { Drawer } from "@/components/ui/drawer";
import { SidebarNav } from "@/components/navigation/sidebar-nav";
import { UserMenu } from "@/components/navigation/user-menu";
import { teacherNavItems, adminNavItems } from "@/config/nav";

/**
 * `variant` (a plain string) - not a `NavItem[]` prop - crosses the
 * Server->Client boundary from layout.tsx. Passing the nav items directly
 * would ship LucideIcon component references as props, which React Server
 * Components cannot serialize.
 */
export function StaffShell({
  variant,
  children,
}: {
  variant: "teacher" | "admin";
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navItems = variant === "admin" ? adminNavItems : teacherNavItems;
  const brandSuffix = variant === "admin" ? "ADMIN" : undefined;

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="px-4 py-4">
          <Logo suffix={brandSuffix} />
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav items={navItems} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu"
          >
            <Menu className="size-5" />
          </button>
          <div className="lg:hidden">
            <Logo suffix={brandSuffix} />
          </div>
          <div className="ml-auto">
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8">{children}</main>
      </div>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Menu">
        <SidebarNav items={navItems} onNavigate={() => setDrawerOpen(false)} />
      </Drawer>
    </div>
  );
}
