import { PageHeader } from "@/components/ui/page-header";
import { AccountInfo } from "@/features/account/components/account-info";

export const metadata = { title: "Tài khoản" };

export default function StudentProfilePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tài khoản" description="Thông tin tài khoản của em." />
      <AccountInfo />
    </div>
  );
}
