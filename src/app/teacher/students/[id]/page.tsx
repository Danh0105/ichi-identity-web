import { TeacherStudentDetailView } from "./student-detail-view";

export default async function TeacherStudentDetailPage({ params }: PageProps<"/teacher/students/[id]">) {
  const { id } = await params;
  return <TeacherStudentDetailView studentId={id} />;
}
