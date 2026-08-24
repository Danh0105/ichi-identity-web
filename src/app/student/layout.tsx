import { AuthGuard } from "@/features/auth/auth-guard";
import { RoleGuard } from "@/features/auth/role-guard";
import { StudentShell } from "@/components/layout/student-shell";
import { STUDENT_ROLES } from "@/config/roles";

export default function StudentLayout({ children }: LayoutProps<"/student">) {
  return (
    <AuthGuard>
      <RoleGuard allowed={STUDENT_ROLES}>
        <StudentShell>{children}</StudentShell>
      </RoleGuard>
    </AuthGuard>
  );
}
