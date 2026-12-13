"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import type { CourseMeta, ExamCategory } from "@/types/quiz";
import { EXAM_CATEGORIES } from "@/data/courses";
import {
  loadCourseSummary,
  loadQuizSession,
  subscribeStorage,
} from "@/lib/storage";
import { CreatorCredit } from "@/components/CreatorCredit";
import { SubjectRequestForm } from "@/components/SubjectRequestForm";
import { ThemeToggle } from "@/components/ThemeToggle";

interface CourseDirectoryProps {
  courses: CourseMeta[];
}

const EMPTY_COURSES_SERVER_SNAPSHOT = false;

export function CourseDirectory({ courses }: CourseDirectoryProps) {
  const [activeCategory, setActiveCategory] = useState<ExamCategory>("Mid-Term");
  const isClient = useSyncExternalStore(
    subscribeStorage,
    () => true,
    () => EMPTY_COURSES_SERVER_SNAPSHOT
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const filteredCourses = courses.filter(
    (course) => course.category === activeCategory
  );

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = index;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % EXAM_CATEGORIES.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + EXAM_CATEGORIES.length) % EXAM_CATEGORIES.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = EXAM_CATEGORIES.length - 1;
    } else {
      return;
    }

    e.preventDefault();
    const nextCategory = EXAM_CATEGORIES[nextIndex];
    setActiveCategory(nextCategory);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Academic Header */}
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
                  VU Exam Prep
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Virtual University MCQ Practice &amp; Instant Review
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/60 dark:text-blue-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Offline-Ready Progress
              </span>
              <ThemeToggle />
            </div>
          </div>

          {/* Exam Term Switcher */}
          <div className="mt-6">
            <div
              role="tablist"
              aria-label="Exam Term Categories"
              className="inline-flex w-full sm:w-auto rounded-xl bg-slate-100 p-1 border border-slate-200 dark:bg-slate-800 dark:border-slate-700"
            >
              {EXAM_CATEGORIES.map((category, idx) => {
                const isSelected = activeCategory === category;
                const count = courses.filter(
                  (c) => c.category === category
                ).length;

                return (
                  <button
                    key={category}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${category}`}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveCategory(category)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`relative flex-1 sm:flex-initial min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isSelected
                        ? "bg-white text-blue-700 shadow-sm after:absolute after:inset-x-3 after:bottom-0 after:border-b-2 after:border-blue-600 dark:bg-slate-900 dark:text-blue-400 dark:after:border-blue-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        isSelected
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
                          : "bg-slate-200/70 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory}`}
          tabIndex={0}
          className="focus:outline-none"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-800 dark:text-slate-200 sm:text-lg">
              {activeCategory} Courses
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {filteredCourses.length}{" "}
              {filteredCourses.length === 1 ? "subject" : "subjects"} available
            </span>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredCourses.map((course) => {
                const summary = isClient
                  ? loadCourseSummary(course.id, course.totalQuestions)
                  : null;
                const session = isClient
                  ? loadQuizSession(course.id, course.totalQuestions)
                  : null;
                const answeredCount = session
                  ? Object.keys(session.answers).length
                  : 0;
                const hasInProgress =
                  Boolean(session) && !session?.completed && answeredCount > 0;

                return (
                  <Link
                    key={course.id}
                    href={`/course/${course.id}`}
                    className="group relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500/60"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-blue-700 ring-1 ring-inset ring-blue-600/15 dark:bg-blue-950/70 dark:text-blue-300 dark:ring-blue-400/20">
                          {course.code}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          <BookOpen className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                          {course.totalQuestions} MCQs
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors dark:text-slate-100 dark:group-hover:text-blue-400">
                        {course.title}
                      </h3>

                      {course.examScope && (
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                          {course.examScope}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {summary ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/15 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/25">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Last: {summary.lastScore}/{summary.lastTotal} (
                            {summary.lastPercentage}%)
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">
                            Not attempted yet
                          </span>
                        )}

                        {hasInProgress && session && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 font-medium text-amber-700 ring-1 ring-inset ring-amber-600/15 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/25">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {answeredCount}/{session.questionOrder.length} saved
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                        Practice
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Layers className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                No {activeCategory} courses added yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
                {activeCategory} MCQ sets will appear here as soon as their
                dataset JSON is placed in{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  /data/
                </code>{" "}
                and registered in{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  /data/courses.ts
                </code>
                .
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Visual Divider & Secondary Sections */}
      <div className="mx-auto w-full max-w-4xl px-4 pb-8 sm:px-6">
        <div className="border-t border-slate-200 pt-8 dark:border-slate-800 space-y-6">
          <SubjectRequestForm />

          {/* About & FAQ for Students and Search Indexing */}
          <section
            aria-labelledby="faq-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-6"
          >
            <h2
              id="faq-heading"
              className="text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg"
            >
              About VU Exam Prep — Quick Test Guide
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  How do I practice Virtual University (VU) Mid-Term MCQs here?
                </dt>
                <dd className="mt-1 text-slate-600 dark:text-slate-400">
                  Pick your course (such as EDU101 or EDU201), choose{" "}
                  <strong className="font-medium text-slate-800 dark:text-slate-200">
                    Start Full Quiz
                  </strong>{" "}
                  or{" "}
                  <strong className="font-medium text-slate-800 dark:text-slate-200">
                    Shuffle Questions
                  </strong>
                  , and get instant answer verification with explanations. No
                  login or account is required.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Does the Exam Timer auto-submit if time runs out?
                </dt>
                <dd className="mt-1 text-slate-600 dark:text-slate-400">
                  No. When{" "}
                  <strong className="font-medium text-slate-800 dark:text-slate-200">
                    Exam Timer (1 min / question)
                  </strong>{" "}
                  is enabled, it tracks your pace and switches to an overtime
                  counter if exceeded—allowing you to keep thinking and finish
                  only when you choose.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-900 dark:text-slate-100">
                  Can I request a new VU subject to be added?
                </dt>
                <dd className="mt-1 text-slate-600 dark:text-slate-400">
                  Yes—use the request form above to send any VU Mid-Term or
                  Final-Term course code directly to{" "}
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    ibn.e.ashiq@gmail.com
                  </span>
                  .
                </dd>
              </div>
            </dl>
          </section>

          <CreatorCredit />
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/70 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400">
        <div className="mx-auto max-w-4xl px-4">
          VU Exam Prep • Progress is saved locally in your browser
        </div>
      </footer>
    </div>
  );
}
