import { CourseDetailView } from "./course-detail-view";

export default async function StudentCourseDetailPage({ params }: PageProps<"/student/courses/[id]">) {
  const { id } = await params;
  return <CourseDetailView courseId={id} />;
}
