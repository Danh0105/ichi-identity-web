"use client";

import { useRouter } from "next/navigation";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Dropdown } from "@/components/ui/dropdown";
import { useAuth } from "@/features/auth/use-auth";

export function UserMenu() {
  const { currentUser, logout } = useAuth();
  const router = useRouter();

  if (!currentUser) return null;

  return (
    <Dropdown
      trigger={
        <span className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100">
          <Avatar name={currentUser.displayName} src={currentUser.avatarUrl} size="sm" />
          <span className="hidden text-left sm:block">
            <span className="block text-sm font-medium text-slate-800">{currentUser.displayName}</span>
            <span className="block text-xs text-slate-500">{currentUser.username}</span>
          </span>
        </span>
      }
      items={[
        { label: "Tài khoản", icon: <UserRound className="size-4" />, onSelect: () => router.push("/account") },
        { label: "Bảo mật", icon: <Settings className="size-4" />, onSelect: () => router.push("/account/security") },
        { label: "Đăng xuất", icon: <LogOut className="size-4" />, danger: true, onSelect: logout },
      ]}
    />
  );
}
