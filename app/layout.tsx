import type { Metadata, Viewport } from "next";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "VU Exam Prep",
  title: {
    default: "VU Exam Prep — Free Virtual University Mid-Term & Final-Term MCQ Practice",
    template: "%s | VU Exam Prep",
  },
  description:
    "Easy, free Virtual University (VU) Mid-Term & Final-Term MCQ practice test app. Practice verified VULMS quiz banks (EDU101, EDU201) with instant explanations, 1-min/MCQ exam timer, and missed-question drills.",
  keywords: [
    "Virtual University",
    "VU Exam Preparation",
    "VU Mid-Term MCQs",
    "VU Mid Term Past Papers",
    "VU Quiz Practice App",
    "VULMS Quiz Solution",
    "EDU101 Mid-Term MCQs",
    "EDU201 Mid-Term MCQs",
    "EDU301 Mid-Term MCQs",
    "EDU402 Mid-Term MCQs",
    "EDU405 Mid-Term MCQs",
    "PSY406 Mid-Term MCQs",
    "VU Online Test Practice",
    "Virtual University Pakistan",
  ],
  authors: [{ name: "Muhammad Bilal", url: "https://mba-dusky.vercel.app/" }],
  creator: "Muhammad Bilal",
  category: "Education",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "VU Exam Prep",
    title: "VU Exam Prep — Free Virtual University Mid-Term MCQ Practice",
    description:
      "Practice verified VU Mid-Term MCQs online with instant explanations, shuffle mode, 1-min/MCQ exam timer, and missed-question review.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VU Exam Prep — Virtual University MCQ Practice",
    description:
      "Easy online MCQ test app for Virtual University Mid-Term & Final-Term exams with instant feedback and explanations.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2563eb" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem("color-scheme");
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute("content", stored === "light" || stored === "dark" ? stored : "light dark");
    }
    var isDark = stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
