import { AuthGuard } from "@/features/auth/auth-guard";
import { RoleGuard } from "@/features/auth/role-guard";
import { StaffShell } from "@/components/layout/staff-shell";
import { ADMIN_AREA_ROLES } from "@/config/roles";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AuthGuard>
      <RoleGuard allowed={ADMIN_AREA_ROLES}>
        <StaffShell variant="admin">{children}</StaffShell>
      </RoleGuard>
    </AuthGuard>
  );
}
