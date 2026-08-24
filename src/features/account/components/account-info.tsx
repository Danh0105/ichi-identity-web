"use client";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/feedback/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ROLE_LABEL } from "@/config/roles";

export function AccountInfo() {
  const { user, isLoading } = useCurrentUser();

  if (isLoading || !user) return <SkeletonCard />;

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-4">
        <Avatar name={user.displayName} src={user.avatarUrl} size="lg" />
        <div>
          <p className="text-lg font-semibold text-slate-900">{user.displayName}</p>
          <p className="text-sm text-slate-500">{user.username}</p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Vai trò</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {user.roles.map((role) => (
              <Badge key={role} tone="info">
                {ROLE_LABEL[role]}
              </Badge>
            ))}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Trường</dt>
          <dd className="mt-1 text-sm text-slate-800">
            {user.schools.map((s) => s.name).join(", ") || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Lớp</dt>
          <dd className="mt-1 text-sm text-slate-800">
            {user.classes.map((c) => c.name).join(", ") || "—"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
