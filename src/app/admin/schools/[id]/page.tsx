import { SchoolDetailView } from "./school-detail-view";

export default async function AdminSchoolDetailPage({ params }: PageProps<"/admin/schools/[id]">) {
  const { id } = await params;
  return <SchoolDetailView schoolId={id} />;
}
