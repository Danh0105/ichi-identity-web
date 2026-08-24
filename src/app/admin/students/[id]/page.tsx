import { StudentDetailView } from "./student-detail-view";

export default async function AdminStudentDetailPage({ params }: PageProps<"/admin/students/[id]">) {
  const { id } = await params;
  return <StudentDetailView studentId={id} />;
}
