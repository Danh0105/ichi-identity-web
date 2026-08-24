import { PageHeader } from "@/components/ui/page-header";
import { AccountInfo } from "@/features/account/components/account-info";

export const metadata = { title: "Tài khoản" };

export default function AccountPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tài khoản" description="Thông tin tài khoản ICHI SKILL của bạn." />
      <AccountInfo />
    </div>
  );
}
