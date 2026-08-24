import { AuthGuard } from "@/features/auth/auth-guard";
import { RoleGuard } from "@/features/auth/role-guard";
import { StaffShell } from "@/components/layout/staff-shell";
import { TEACHER_AREA_ROLES } from "@/config/roles";

export default function TeacherLayout({ children }: LayoutProps<"/teacher">) {
  return (
    <AuthGuard>
      <RoleGuard allowed={TEACHER_AREA_ROLES}>
        <StaffShell variant="teacher">{children}</StaffShell>
      </RoleGuard>
    </AuthGuard>
  );
}
