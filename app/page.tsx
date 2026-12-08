import { COURSES } from "@/data/courses";
import { getSiteUrl } from "@/lib/seo";
import { CourseDirectory } from "@/components/CourseDirectory";

export default function HomePage() {
  const siteUrl = getSiteUrl();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "VU Exam Prep",
      url: siteUrl,
      description:
        "Free, easy-to-use Virtual University (VU) Mid-Term & Final-Term MCQ practice test web app with instant explanations and exam timer mode.",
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
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "VU Exam Prep",
      url: siteUrl,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Verified Virtual University Mid-Term MCQ banks",
        "Instant answer verification and detailed explanations",
        "Optional 1-minute-per-question exam timer mode",
        "Shuffle questions and Practice Incorrect Only drills",
        "Offline-ready progress saved in browser",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I practice Virtual University (VU) Mid-Term MCQs on VU Exam Prep?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Select your VU course (such as EDU101 or EDU201) on the home page, choose Start Full Quiz or Shuffle Questions, and optionally enable the 1-minute-per-question Exam Timer. No signup or login is required.",
          },
        },
        {
          "@type": "Question",
          name: "Does the Exam Timer auto-submit if time runs out?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. When Exam Timer mode is enabled (1 minute per question), the timer switches to an overtime counter if time runs out so you can still think and finish the quiz at your own pace.",
          },
        },
        {
          "@type": "Question",
          name: "Can I request a new VU subject to be added?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Use the Request a Subject form on the home page to send any VU Mid-Term or Final-Term course code directly to ibn.e.ashiq@gmail.com.",
          },
        },
      ],
    },
  ];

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
