"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  CircleDashed,
  Clock,
  Info,
  RotateCcw,
  Target,
  XCircle,
} from "lucide-react";
import type { CourseMeta, MCQ } from "@/types/quiz";

interface ResultsScreenProps {
  course: CourseMeta;
  questions: MCQ[];
  answers: Record<number, string>;
  timerEnabled?: boolean;
  elapsedSeconds?: number;
  totalSecondsAllocated?: number;
  onPracticeIncorrect: (incorrectIds: number[]) => void;
  onRestartFull: () => void;
}

function formatDuration(totalSecs: number): string {
  const abs = Math.max(0, Math.floor(totalSecs));
  const mins = Math.floor(abs / 60);
  const secs = abs % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function ResultsScreen({
  course,
  questions,
  answers,
  timerEnabled = false,
  elapsedSeconds = 0,
  totalSecondsAllocated = 0,
  onPracticeIncorrect,
  onRestartFull,
}: ResultsScreenProps) {
  const total = questions.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const incorrectIds: number[] = [];

  for (const q of questions) {
    const selected = answers[q.id];
    if (selected === undefined) {
      unansweredCount++;
    } else if (selected === q.correct_answer) {
      correctCount++;
    } else {
      incorrectCount++;
      incorrectIds.push(q.id);
    }
  }

  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let badgeLabel = "Needs Review";
  let badgeClass =
    "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60";
  if (percentage >= 80) {
    badgeLabel = "Exam Ready";
    badgeClass =
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60";
  } else if (percentage >= 60) {
    badgeLabel = "Good Progress";
    badgeClass =
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60";
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Score Summary Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
              {course.code} • {course.category}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
              Quiz Results
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {course.title}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold ${badgeClass}`}
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            {badgeLabel}
          </span>
        </div>

        {/* Big Score & Percentage */}
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl bg-slate-50 border border-slate-200/80 px-6 py-6 text-center dark:bg-slate-800/60 dark:border-slate-700/80 sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Score
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              {correctCount}{" "}
              <span className="text-xl font-semibold text-slate-500 dark:text-slate-400">
                / {total}
              </span>
            </p>
          </div>

          <div className="mt-4 sm:mt-0 sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Accuracy
            </p>
            <p className="mt-1 text-4xl font-extrabold tracking-tight text-blue-600 dark:text-blue-400">
              {percentage}%
            </p>
          </div>
        </div>

        {/* Breakdown Counts */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-center dark:border-emerald-800/60 dark:bg-emerald-950/40">
            <div className="flex items-center justify-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Correct
            </div>
            <p className="mt-1 text-xl font-bold text-emerald-900 dark:text-emerald-200">
              {correctCount}
            </p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-center dark:border-rose-800/60 dark:bg-rose-950/40">
            <div className="flex items-center justify-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Incorrect
            </div>
            <p className="mt-1 text-xl font-bold text-rose-900 dark:text-rose-200">
              {incorrectCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-100/70 p-3 text-center dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex items-center justify-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <CircleDashed className="h-4 w-4" aria-hidden="true" />
              Unanswered
            </div>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
              {unansweredCount}
            </p>
          </div>
        </div>

        {timerEnabled && totalSecondsAllocated > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
              <Clock
                className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0"
                aria-hidden="true"
              />
              <span>
                Time Taken: {formatDuration(elapsedSeconds)} /{" "}
                {formatDuration(totalSecondsAllocated)}
              </span>
            </div>
            {elapsedSeconds <= totalSecondsAllocated ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60">
                Within Time
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60">
                Overtime +{formatDuration(elapsedSeconds - totalSecondsAllocated)}
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {incorrectCount > 0 && (
            <button
              type="button"
              onClick={() => onPracticeIncorrect(incorrectIds)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <Target className="h-4 w-4" aria-hidden="true" />
              Practice Incorrect Only ({incorrectCount})
            </button>
          )}

          <button
            type="button"
            onClick={onRestartFull}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restart Full Quiz
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Courses
          </Link>
        </div>
      </section>

      {/* Detailed Question Review */}
      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-slate-100">
          Answer Review ({questions.length} Questions)
        </h2>

        <div className="space-y-4">
          {questions.map((mcq, index) => {
            const selected = answers[mcq.id];
            const isAnswered = selected !== undefined;
            const isCorrect = isAnswered && selected === mcq.correct_answer;

            return (
              <article
                key={mcq.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Question {index + 1} (MCQ #{mcq.id})
                  </span>
                  {isAnswered ? (
                    isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Incorrect
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Unanswered
                    </span>
                  )}
                </div>

                <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {mcq.question}
                </h3>

                <div className="mt-3 space-y-1.5 text-sm">
                  {isAnswered && !isCorrect && (
                    <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300">
                      <span className="font-semibold">Your answer:</span>{" "}
                      {selected}
                    </p>
                  )}
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <span className="font-semibold">Correct answer:</span>{" "}
                    {mcq.correct_answer}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    Explanation:
                  </span>{" "}
                  {mcq.explanation}
                </p>

                {mcq.verification_note && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-200">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>{mcq.verification_note}</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
