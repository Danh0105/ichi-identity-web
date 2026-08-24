import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/feedback/empty-state";

export const metadata = { title: "Báo cáo" };

export default function TeacherReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Báo cáo" description="Thống kê và phân tích tiến độ học tập nâng cao." />
      <EmptyState
        title="Báo cáo nâng cao đang được phát triển"
        description="Tính năng phân tích tiến độ chi tiết sẽ có mặt trong giai đoạn tiếp theo."
      />
    </div>
  );
}
