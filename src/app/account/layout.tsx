import { AuthGuard } from "@/features/auth/auth-guard";
import { AccountShell } from "@/components/layout/account-shell";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <AuthGuard>
      <AccountShell>{children}</AccountShell>
    </AuthGuard>
  );
}
