import { COURSES } from "@/data/courses";
import { getSiteUrl } from "@/lib/seo";
import { CourseDirectory } from "@/components/CourseDirectory";

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VU Exam Prep",
    url: siteUrl,
    description:
      "Virtual University (VU) Mid-Term & Final-Term MCQ practice web app with instant explanations and exam timer mode.",
    publisher: {
      "@type": "Person",
      name: "Muhammad Bilal",
      url: "https://mba-dusky.vercel.app/",
    },
    mainEntity: {
      "@type": "ItemList",
      name: "Virtual University MCQ Practice Courses",
      itemListElement: COURSES.map((course, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `${siteUrl}/course/${course.id}`,
        name: `${course.code}: ${course.title} (${course.category} - ${course.totalQuestions} MCQs)`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CourseDirectory courses={COURSES} />
    </>
  );
}
