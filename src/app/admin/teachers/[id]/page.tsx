import { TeacherDetailView } from "./teacher-detail-view";

export default async function AdminTeacherDetailPage({ params }: PageProps<"/admin/teachers/[id]">) {
  const { id } = await params;
  return <TeacherDetailView teacherId={id} />;
}
