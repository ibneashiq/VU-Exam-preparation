import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { COURSES, getCourseById } from "@/data/courses";
import { loadCourseDataset } from "@/lib/courseLoader";
import { getSiteUrl } from "@/lib/seo";
import { QuizWorkspace } from "@/components/QuizWorkspace";

export function generateStaticParams() {
  return COURSES.map((course) => ({
    id: course.id,
  }));
}

interface CoursePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { id } = await params;
  const course = getCourseById(id);

  if (!course) {
    return {
      title: "Course Not Found",
    };
  }

  const title = `${course.code} ${course.title} — ${course.category} MCQs Practice`;
  const description = `Practice ${course.totalQuestions} verified Virtual University (VU) ${course.code} (${course.title}) ${course.category} MCQs (${course.examScope ?? "Quiz Bank"}) with instant answers, explanations, and optional 1-min/MCQ exam timer.`;

  return {
    title,
    description,
    keywords: [
      course.code,
      `${course.code} MCQs`,
      `${course.code} ${course.category}`,
      `${course.code} ${course.title}`,
      `VU ${course.code} quiz`,
      "Virtual University Mid-Term MCQs",
      "VULMS quiz preparation",
    ],
    alternates: {
      canonical: `/course/${course.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${getSiteUrl()}/course/${course.id}`,
      type: "article",
    },
  };
}

async function CourseLoader({ params }: CoursePageProps) {
  const { id } = await params;
  const course = getCourseById(id);

  if (!course) {
    notFound();
  }

  const dataset = await loadCourseDataset(course);
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: `${course.code}: ${course.title} (${course.category} MCQs)`,
    description: dataset.exam_type,
    url: `${siteUrl}/course/${course.id}`,
    educationalAlignment: {
      "@type": "AlignmentObject",
      alignmentType: "educationalSubject",
      targetName: course.title,
    },
    numberOfQuestions: dataset.total_unique_mcqs,
    provider: {
      "@type": "Person",
      name: "Muhammad Bilal",
      url: "https://mba-dusky.vercel.app/",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <QuizWorkspace course={course} dataset={dataset} />
    </>
  );
}

export default function CoursePage({ params }: CoursePageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
          Loading course quiz...
        </div>
      }
    >
      <CourseLoader params={params} />
    </Suspense>
  );
}
