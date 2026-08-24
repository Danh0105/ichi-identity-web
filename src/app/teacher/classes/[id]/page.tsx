import { ClassDetailView } from "./class-detail-view";

export default async function TeacherClassDetailPage({ params }: PageProps<"/teacher/classes/[id]">) {
  const { id } = await params;
  return <ClassDetailView classId={id} />;
}
