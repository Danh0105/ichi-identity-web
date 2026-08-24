import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/feedback/empty-state";

export const metadata = { title: "Khóa học" };

export default function AdminCoursesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Khóa học" description="Quản lý chương trình và khóa học." />
      <EmptyState
        title="Quản lý khóa học đang được phát triển"
        description="Tính năng tạo và quản lý khóa học sẽ có mặt khi API tương ứng sẵn sàng."
      />
    </div>
  );
}
