import { Suspense } from "react";
import { notFound } from "next/navigation";
import { COURSES, getCourseById } from "@/data/courses";
import { loadCourseDataset } from "@/lib/courseLoader";
import { QuizWorkspace } from "@/components/QuizWorkspace";

export function generateStaticParams() {
  return COURSES.map((course) => ({
    id: course.id,
  }));
}

interface CoursePageProps {
  params: Promise<{ id: string }>;
}

async function CourseLoader({ params }: CoursePageProps) {
  const { id } = await params;
  const course = getCourseById(id);

  if (!course) {
    notFound();
  }

  const dataset = await loadCourseDataset(course);

  return <QuizWorkspace course={course} dataset={dataset} />;
}

export default function CoursePage({ params }: CoursePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading course quiz...
        </div>
      }
    >
      <CourseLoader params={params} />
    </Suspense>
  );
}
