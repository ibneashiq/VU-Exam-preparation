"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, LayoutGrid } from "lucide-react";
import type { MCQ } from "@/types/quiz";

interface QuestionTimelineProps {
  questions: MCQ[];
  currentIndex: number;
  answers: Record<number, string>;
  onSelectIndex: (index: number) => void;
}

export function QuestionTimeline({
  questions,
  currentIndex,
  answers,
  onSelectIndex,
}: QuestionTimelineProps) {
  const [isGridOpen, setIsGridOpen] = useState(false);
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isGridOpen && activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentIndex, isGridOpen]);

  const getStatusStyles = (mcq: MCQ, isActive: boolean) => {
    const userAnswer = answers[mcq.id];
    const isAnswered = userAnswer !== undefined;
    const isCorrect = isAnswered && userAnswer === mcq.correct_answer;

    let colorClass =
      "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700";
    let statusLabel = "Unanswered";

    if (isAnswered) {
      if (isCorrect) {
        colorClass =
          "border-emerald-500 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/70 dark:bg-emerald-950/70 dark:text-emerald-300 dark:hover:bg-emerald-900/60";
        statusLabel = "Correct";
      } else {
        colorClass =
          "border-rose-500 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-500/70 dark:bg-rose-950/70 dark:text-rose-300 dark:hover:bg-rose-900/60";
        statusLabel = "Incorrect";
      }
    }

    const activeClass = isActive
      ? "ring-2 ring-blue-600 ring-offset-2 border-blue-600 font-bold dark:ring-blue-400 dark:ring-offset-slate-900 dark:border-blue-400"
      : "";

    return { colorClass, activeClass, statusLabel };
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Question Map ({currentIndex + 1}/{questions.length})
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Correct
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
            Incorrect
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-slate-400 bg-white dark:border-slate-600 dark:bg-slate-800" />
            Unanswered
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsGridOpen((prev) => !prev)}
          aria-expanded={isGridOpen}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isGridOpen ? "Strip View" : "All Questions"}</span>
          {isGridOpen ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {isGridOpen ? (
        <div
          className="grid grid-cols-7 gap-1.5 pt-1 sm:grid-cols-10 md:grid-cols-14"
          role="navigation"
          aria-label="Question timeline grid"
        >
          {questions.map((mcq, idx) => {
            const isActive = idx === currentIndex;
            const { colorClass, activeClass, statusLabel } = getStatusStyles(
              mcq,
              isActive
            );
            return (
              <button
                key={mcq.id}
                type="button"
                onClick={() => {
                  onSelectIndex(idx);
                  setIsGridOpen(false);
                }}
                aria-label={`Question ${idx + 1}, ${statusLabel}`}
                aria-current={isActive ? "step" : undefined}
                className={`flex h-9 w-full items-center justify-center rounded-lg border text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${colorClass} ${activeClass}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      ) : (
        <div
          className="timeline-scroll flex items-center gap-1.5 overflow-x-auto px-1 py-1.5"
          role="navigation"
          aria-label="Question timeline"
        >
          {questions.map((mcq, idx) => {
            const isActive = idx === currentIndex;
            const { colorClass, activeClass, statusLabel } = getStatusStyles(
              mcq,
              isActive
            );
            return (
              <button
                key={mcq.id}
                ref={isActive ? activeItemRef : null}
                type="button"
                onClick={() => onSelectIndex(idx)}
                aria-label={`Question ${idx + 1}, ${statusLabel}`}
                aria-current={isActive ? "step" : undefined}
                className={`flex h-9 min-w-[36px] shrink-0 items-center justify-center rounded-lg border px-2 text-xs font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${colorClass} ${activeClass}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
