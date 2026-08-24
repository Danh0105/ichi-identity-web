import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/feedback/empty-state";

export const metadata = { title: "Bài tập" };

export default function TeacherAssignmentsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Bài tập" description="Quản lý và chấm bài tập của học sinh." />
      <EmptyState
        title="Chức năng chấm bài đang được phát triển"
        description="Danh sách bài tập cần chấm sẽ hiển thị tại đây khi API tương ứng sẵn sàng."
      />
    </div>
  );
}
