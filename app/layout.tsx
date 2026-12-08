import type { Metadata, Viewport } from "next";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "VU Exam Prep — Virtual University Mid-Term & Final-Term MCQ Practice",
    template: "%s | VU Exam Prep",
  },
  description:
    "Free Virtual University (VU) Mid-Term & Final-Term MCQ practice platform. Practice verified VULMS quiz banks for EDU101, EDU201, and more with instant explanations and exam timer mode.",
  keywords: [
    "Virtual University",
    "VU Exam Preparation",
    "VU Mid-Term MCQs",
    "VU Midterm Exam Practice",
    "VULMS Quiz Practice",
    "EDU101 Mid-Term MCQs",
    "EDU201 Mid-Term MCQs",
    "VU Quiz Solution",
    "VU Past Papers MCQs",
  ],
  authors: [{ name: "Muhammad Bilal", url: "https://mba-dusky.vercel.app/" }],
  creator: "Muhammad Bilal",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "VU Exam Prep",
    title:
      "VU Exam Prep — Virtual University Mid-Term & Final-Term MCQ Practice",
    description:
      "Practice Virtual University (VU) Mid-Term MCQs with instant explanations, 1-min/MCQ exam timer mode, and offline progress saving.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VU Exam Prep — Virtual University MCQ Practice",
    description:
      "Practice VU Mid-Term MCQs for EDU101, EDU201 & more with instant feedback and exam timer mode.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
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
