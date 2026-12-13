"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  Info,
  Play,
  PlayCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Timer,
  XCircle,
} from "lucide-react";
import type {
  CourseDataset,
  CourseMeta,
  CourseScoreSummary,
  MCQ,
  QuizMode,
  QuizSessionState,
} from "@/types/quiz";
import {
  loadCourseSummary,
  loadQuizSession,
  saveCourseSummary,
  saveQuizSession,
  subscribeStorage,
} from "@/lib/storage";
import { QuestionTimeline } from "@/components/QuestionTimeline";
import { ResultsScreen } from "@/components/ResultsScreen";
import { ThemeToggle } from "@/components/ThemeToggle";

interface QuizWorkspaceProps {
  course: CourseMeta;
  dataset: CourseDataset;
}

type WorkspaceStage = "prep" | "quiz" | "results";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function shuffleIds(ids: number[]): number[] {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatClock(totalSecs: number): string {
  const abs = Math.max(0, Math.floor(totalSecs));
  const mins = Math.floor(abs / 60);
  const secs = abs % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function QuizWorkspace({ course, dataset }: QuizWorkspaceProps) {
  const [stage, setStage] = useState<WorkspaceStage>("prep");
  const validMcqIds = useMemo(
    () => new Set(dataset.mcqs.map((m) => m.id)),
    [dataset.mcqs]
  );

  const savedSession = useSyncExternalStore(
    subscribeStorage,
    () => loadQuizSession(course.id, dataset.total_unique_mcqs, validMcqIds),
    () => null
  );
  const summary = useSyncExternalStore(
    subscribeStorage,
    () => loadCourseSummary(course.id, dataset.total_unique_mcqs),
    () => null
  );

  const [questionOrder, setQuestionOrder] = useState<number[]>(() =>
    dataset.mcqs.map((m) => m.id)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [mode, setMode] = useState<QuizMode>("full");
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [totalSecondsAllocated, setTotalSecondsAllocated] = useState(
    () => dataset.mcqs.length * 60
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [questionSeconds, setQuestionSeconds] = useState(0);

  const mcqById = useMemo(() => {
    const map = new Map<number, MCQ>();
    for (const mcq of dataset.mcqs) {
      map.set(mcq.id, mcq);
    }
    return map;
  }, [dataset.mcqs]);

  const activeQuestions = useMemo(() => {
    return questionOrder
      .map((id) => mcqById.get(id))
      .filter((q): q is MCQ => Boolean(q));
  }, [questionOrder, mcqById]);

  const persistSession = useCallback(
    (
      nextOrder: number[],
      nextIndex: number,
      nextAnswers: Record<number, string>,
      nextMode: QuizMode,
      completed: boolean,
      nextTimerEnabled: boolean = timerEnabled,
      nextAllocated: number = totalSecondsAllocated,
      nextElapsed: number = elapsedSeconds
    ) => {
      const session: QuizSessionState = {
        courseId: course.id,
        questionOrder: nextOrder,
        currentIndex: nextIndex,
        answers: nextAnswers,
        mode: nextMode,
        completed,
        updatedAt: Date.now(),
        timerEnabled: nextTimerEnabled,
        totalSecondsAllocated: nextAllocated,
        elapsedSeconds: nextElapsed,
      };
      saveQuizSession(session);
    },
    [course.id, elapsedSeconds, timerEnabled, totalSecondsAllocated]
  );

  const startQuiz = useCallback(
    (selectedMode: QuizMode, customIds?: number[]) => {
      const allIds = dataset.mcqs.map((m) => m.id);
      let nextOrder = allIds;
      if (selectedMode === "shuffled") {
        nextOrder = shuffleIds(allIds);
      } else if (selectedMode === "incorrect" && customIds) {
        nextOrder = customIds;
      }

      const nextAllocated = nextOrder.length * 60;
      setMode(selectedMode);
      setQuestionOrder(nextOrder);
      setCurrentIndex(0);
      setAnswers({});
      setTotalSecondsAllocated(nextAllocated);
      setElapsedSeconds(0);
      setQuestionSeconds(0);
      setStage("quiz");
      persistSession(
        nextOrder,
        0,
        {},
        selectedMode,
        false,
        timerEnabled,
        nextAllocated,
        0
      );
    },
    [dataset.mcqs, persistSession, timerEnabled]
  );

  const resumeQuiz = useCallback(() => {
    if (!savedSession) return;
    const restoredAllocated =
      savedSession.totalSecondsAllocated ??
      savedSession.questionOrder.length * 60;
    const restoredTimer = Boolean(savedSession.timerEnabled);
    const restoredElapsed = savedSession.elapsedSeconds ?? 0;

    setQuestionOrder(savedSession.questionOrder);
    setCurrentIndex(
      Math.min(
        savedSession.currentIndex,
        Math.max(0, savedSession.questionOrder.length - 1)
      )
    );
    setAnswers(savedSession.answers);
    setMode(savedSession.mode);
    setTimerEnabled(restoredTimer);
    setTotalSecondsAllocated(restoredAllocated);
    setElapsedSeconds(restoredElapsed);
    setQuestionSeconds(0);
    setStage("quiz");
  }, [savedSession]);

  const finishQuiz = useCallback(() => {
    let correct = 0;
    for (const q of activeQuestions) {
      if (answers[q.id] === q.correct_answer) {
        correct++;
      }
    }
    const total = activeQuestions.length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

    const nextSummary: CourseScoreSummary = {
      lastScore: correct,
      lastTotal: total,
      lastPercentage: percentage,
      lastAttemptedAt: Date.now(),
    };
    saveCourseSummary(course.id, nextSummary);

    persistSession(questionOrder, currentIndex, answers, mode, true);
    setStage("results");
  }, [
    activeQuestions,
    answers,
    course.id,
    currentIndex,
    mode,
    persistSession,
    questionOrder,
  ]);

  const currentQuestion = activeQuestions[currentIndex];

  const handleSelectOption = useCallback(
    (option: string) => {
      if (!currentQuestion) return;
      if (answers[currentQuestion.id] !== undefined) return; // Lock after selection

      const nextAnswers = {
        ...answers,
        [currentQuestion.id]: option,
      };
      setAnswers(nextAnswers);
      persistSession(questionOrder, currentIndex, nextAnswers, mode, false);
    },
    [answers, currentIndex, currentQuestion, mode, persistSession, questionOrder]
  );

  const handleNavigate = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= activeQuestions.length) return;
      setCurrentIndex(nextIndex);
      setQuestionSeconds(0);
      persistSession(questionOrder, nextIndex, answers, mode, false);
    },
    [activeQuestions.length, answers, mode, persistSession, questionOrder]
  );

  const isCurrentAnswered = currentQuestion
    ? answers[currentQuestion.id] !== undefined
    : false;

  // Live exam timer: counts total elapsed seconds & current question pace.
  // Never auto-submits or locks the quiz if time exceeds the 1-min/MCQ allocation.
  useEffect(() => {
    if (stage !== "quiz" || !timerEnabled) return;

    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (next % 5 === 0) {
          persistSession(
            questionOrder,
            currentIndex,
            answers,
            mode,
            false,
            true,
            totalSecondsAllocated,
            next
          );
        }
        return next;
      });
      if (!isCurrentAnswered) {
        setQuestionSeconds((prev) => prev + 1);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [
    answers,
    currentIndex,
    isCurrentAnswered,
    mode,
    persistSession,
    questionOrder,
    stage,
    timerEnabled,
    totalSecondsAllocated,
  ]);

  // Keyboard shortcuts: 1-4 or A-D to answer, ArrowLeft/ArrowRight to navigate
  useEffect(() => {
    if (stage !== "quiz" || !currentQuestion) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentIndex < activeQuestions.length - 1) {
          handleNavigate(currentIndex + 1);
        }
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentIndex > 0) {
          handleNavigate(currentIndex - 1);
        }
        return;
      }

      const keyUpper = e.key.toUpperCase();
      let optionIndex = -1;
      if (["1", "2", "3", "4"].includes(e.key)) {
        optionIndex = Number(e.key) - 1;
      } else if (OPTION_LETTERS.includes(keyUpper)) {
        optionIndex = OPTION_LETTERS.indexOf(keyUpper);
      }

      if (
        optionIndex >= 0 &&
        optionIndex < currentQuestion.options.length &&
        answers[currentQuestion.id] === undefined
      ) {
        e.preventDefault();
        handleSelectOption(currentQuestion.options[optionIndex]);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeQuestions.length,
    answers,
    currentIndex,
    currentQuestion,
    handleNavigate,
    handleSelectOption,
    stage,
  ]);

  // Live tally for quiz header
  const { correctCount, incorrectCount, answeredCount } = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    for (const q of activeQuestions) {
      const sel = answers[q.id];
      if (sel !== undefined) {
        if (sel === q.correct_answer) correct++;
        else incorrect++;
      }
    }
    return {
      correctCount: correct,
      incorrectCount: incorrect,
      answeredCount: correct + incorrect,
    };
  }, [activeQuestions, answers]);

  // --- STAGE 1: PREP SCREEN ---
  if (stage === "prep") {
    const savedAnsweredCount = savedSession
      ? Object.keys(savedSession.answers).length
      : 0;
    const canResume =
      Boolean(savedSession) &&
      !savedSession?.completed &&
      savedAnsweredCount > 0;

    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Courses
            </Link>
            <div className="flex items-center gap-2.5">
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-bold text-blue-700 dark:bg-blue-950/70 dark:text-blue-300">
                {course.category}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1 font-mono text-xs font-bold text-white">
                {course.code}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <BookOpen className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                {dataset.total_unique_mcqs} Unique MCQs
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
              {course.title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{dataset.exam_type}</p>

            {summary && (
              <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm dark:border-emerald-800/60 dark:bg-emerald-950/40">
                <div className="flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-300">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Last Attempt: {summary.lastScore}/{summary.lastTotal} (
                    {summary.lastPercentage}%)
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 space-y-3">
              {/* Optional Exam Timer Toggle */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5 dark:border-slate-700 dark:bg-slate-800/60">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300">
                    <Timer className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Exam Timer (1 min / question)
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {timerEnabled
                        ? `Total time: ${dataset.total_unique_mcqs} min — quiz only ends when you choose; overtime still lets you think.`
                        : "Off — practice at your own pace without a countdown."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={timerEnabled}
                  aria-label="Enable Exam Timer"
                  onClick={() => setTimerEnabled((prev) => !prev)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    timerEnabled ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                      timerEnabled ? "translate-x-5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </div>

              {canResume && savedSession && (
                <button
                  type="button"
                  onClick={resumeQuiz}
                  className="flex min-h-[52px] w-full items-center justify-between rounded-xl bg-blue-600 px-5 py-3.5 text-left text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <div className="flex items-center gap-3">
                    <Play className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <div>
                      <div className="text-sm font-bold">Resume Progress</div>
                      <div className="text-xs text-blue-100">
                        {savedAnsweredCount} of{" "}
                        {savedSession.questionOrder.length} answered • Question{" "}
                        {savedSession.currentIndex + 1}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={() => startQuiz("full")}
                className={`flex min-h-[52px] w-full items-center justify-between rounded-xl px-5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  canResume
                    ? "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    : "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-bold">Start Full Quiz</div>
                    <div
                      className={`text-xs ${
                        canResume
                          ? "text-slate-600 dark:text-slate-400"
                          : "text-blue-100"
                      }`}
                    >
                      Practice all {dataset.total_unique_mcqs} questions in
                      order
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => startQuiz("shuffled")}
                className="flex min-h-[52px] w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-left text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <div className="flex items-center gap-3">
                  <Shuffle
                    className="h-5 w-5 shrink-0 text-slate-600 dark:text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-bold">Shuffle Questions</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Randomized question order for realistic exam practice
                    </div>
                  </div>
                </div>
                <ArrowRight
                  className="h-5 w-5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs text-slate-600 dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-400">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Keyboard Shortcuts (Desktop)
              </p>
              <p className="mt-1">
                Press <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">1</kbd>–
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">4</kbd> or{" "}
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">A</kbd>–
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">D</kbd> to
                answer, and{" "}
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">←</kbd>{" "}
                <kbd className="rounded border bg-white px-1.5 py-0.5 font-mono dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">→</kbd> to
                navigate.
              </p>
            </div>
          </div>

          {dataset.sources && dataset.sources.length > 0 && (
            <section
              aria-labelledby="course-references-heading"
              className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2
                    id="course-references-heading"
                    className="text-base font-bold text-slate-900 dark:text-slate-100"
                  >
                    References &amp; Video Sources
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Original study videos and materials used to compile this{" "}
                    {course.code} MCQ bank.
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {dataset.sources.length}{" "}
                  {dataset.sources.length === 1 ? "source" : "sources"}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {dataset.sources.map((src, idx) => {
                  const key = src.video_id ?? src.source_id ?? `${src.title}-${idx}`;
                  if (src.url) {
                    return (
                      <li key={key}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-start justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-3 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700/80 dark:bg-slate-800/50 dark:hover:border-blue-500/50 dark:hover:bg-blue-950/30"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <PlayCircle
                              className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-slate-900 group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400 break-words">
                                {src.title}
                              </div>
                              {src.note && (
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  {src.note}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 pt-0.5">
                            {typeof src.raw_mcqs_count === "number" && (
                              <span className="hidden sm:inline-flex rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                                {src.raw_mcqs_count} MCQs
                              </span>
                            )}
                            <ExternalLink
                              className="h-4 w-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                              aria-hidden="true"
                            />
                          </div>
                        </a>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={key}
                      className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-4 py-3 dark:border-slate-700/80 dark:bg-slate-800/50"
                    >
                      <FileText
                        className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-slate-100 break-words">
                          {src.title}
                        </div>
                        {src.note && (
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {src.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </main>
      </div>
    );
  }

  // --- STAGE 3: RESULTS SCREEN ---
  if (stage === "results") {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
            <button
              type="button"
              onClick={() => setStage("quiz")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Review in Quiz Mode
            </button>
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-400">
                {course.code}
              </span>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="flex-1">
          <ResultsScreen
            course={course}
            questions={activeQuestions}
            answers={answers}
            timerEnabled={timerEnabled}
            elapsedSeconds={elapsedSeconds}
            totalSecondsAllocated={totalSecondsAllocated}
            onPracticeIncorrect={(ids) => startQuiz("incorrect", ids)}
            onRestartFull={() => startQuiz("full")}
          />
        </main>
      </div>
    );
  }

  // --- STAGE 2: INTERACTIVE QUIZ INTERFACE ---
  if (!currentQuestion) return null;

  const selectedOption = answers[currentQuestion.id];
  const isAnswered = selectedOption !== undefined;
  const isUserCorrect =
    isAnswered && selectedOption === currentQuestion.correct_answer;
  const isSingleRecall = currentQuestion.options.length === 1;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Quiz Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setStage("prep")}
              aria-label="Back to course options"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                  {course.code}
                </span>
                {mode === "shuffled" && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Shuffled
                  </span>
                )}
                {mode === "incorrect" && (
                  <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    Missed Drill
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {correctCount} ✓
                </span>
                <span>•</span>
                <span className="text-rose-700 dark:text-rose-400 font-medium">
                  {incorrectCount} ✕
                </span>
                <span>•</span>
                <span>
                  {answeredCount}/{activeQuestions.length} done
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            {timerEnabled && (
              <div
                aria-label="Total quiz timer"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold sm:text-sm ${
                  elapsedSeconds > totalSecondsAllocated
                    ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300"
                    : totalSecondsAllocated - elapsedSeconds <= 300
                      ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                      : "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {elapsedSeconds <= totalSecondsAllocated ? (
                  <span>
                    {formatClock(totalSecondsAllocated - elapsedSeconds)}
                  </span>
                ) : (
                  <span>
                    +{formatClock(elapsedSeconds - totalSecondsAllocated)}
                  </span>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={finishQuiz}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 sm:text-sm"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Finish &amp; Results</span>
              <span className="sm:hidden">Finish</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Quiz Body */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-4 sm:px-6 sm:py-6 space-y-4">
        <QuestionTimeline
          questions={activeQuestions}
          currentIndex={currentIndex}
          answers={answers}
          onSelectIndex={handleNavigate}
        />

        {/* Question Card */}
        <section
          aria-labelledby="question-heading"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Question {currentIndex + 1} of {activeQuestions.length}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {timerEnabled && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
                    isAnswered
                      ? "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                      : questionSeconds > 60
                        ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300"
                        : 60 - questionSeconds <= 15
                          ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300"
                          : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300"
                  }`}
                >
                  <Timer className="h-3 w-3" aria-hidden="true" />
                  {isAnswered
                    ? `${formatClock(questionSeconds)}`
                    : questionSeconds <= 60
                      ? formatClock(60 - questionSeconds)
                      : `+${formatClock(questionSeconds - 60)}`}
                </span>
              )}
              {isSingleRecall && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Recall Check
                </span>
              )}
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                MCQ #{currentQuestion.id}
              </span>
            </div>
          </div>

          <h1
            id="question-heading"
            className="mt-3 text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100 sm:text-xl"
          >
            {currentQuestion.question}
          </h1>

          {/* Options */}
          <div className="mt-5 space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
              const isSelected = selectedOption === option;
              const isCorrectOption = option === currentQuestion.correct_answer;

              let buttonStyles =
                "border-slate-200 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-blue-950/30";
              let badgeStyles =
                "border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300";

              if (isAnswered) {
                if (isCorrectOption) {
                  buttonStyles =
                    "border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100";
                  badgeStyles =
                    "border-emerald-600 bg-emerald-600 text-white";
                } else if (isSelected) {
                  buttonStyles =
                    "border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100";
                  badgeStyles = "border-rose-600 bg-rose-600 text-white";
                } else {
                  buttonStyles =
                    "border-slate-200 bg-slate-50/60 text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400";
                  badgeStyles =
                    "border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500";
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(option)}
                  aria-pressed={isSelected}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-base ${buttonStyles} ${
                    isAnswered ? "cursor-default" : "cursor-pointer active:scale-[0.99]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${badgeStyles}`}
                    >
                      {letter}
                    </span>
                    <span className="wrap-break-word">{option}</span>
                  </div>

                  {isAnswered && isCorrectOption && (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  )}
                  {isAnswered && isSelected && !isCorrectOption && (
                    <XCircle
                      className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {isSingleRecall && !isAnswered && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              This item is from a spoken-narration recall set without multiple
              distractors. Tap the option to verify and view the explanation.
            </p>
          )}

          {/* Instant Feedback & Explanation Card */}
          <div aria-live="polite" className="mt-5">
            {isAnswered && (
              <div
                className={`rounded-xl border p-4 ${
                  isUserCorrect
                    ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/40"
                    : "border-rose-200 bg-rose-50/70 dark:border-rose-800/60 dark:bg-rose-950/40"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isUserCorrect ? (
                    <>
                      <CheckCircle2
                        className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        Correct!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle
                        className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-bold text-rose-900 dark:text-rose-200">
                        Incorrect — Correct answer:{" "}
                        <span className="underline decoration-rose-400">
                          {currentQuestion.correct_answer}
                        </span>
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {currentQuestion.explanation}
                </p>

                {currentQuestion.verification_note && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-200 bg-white/80 px-3 py-2 text-xs text-blue-900 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-200">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                      aria-hidden="true"
                    />
                    <span>{currentQuestion.verification_note}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Sticky Bottom Navigation Bar */}
      <nav
        aria-label="Question navigation"
        className="sticky bottom-0 z-20 border-t border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => handleNavigate(currentIndex - 1)}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 sm:flex-initial sm:min-w-[140px]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>

          {currentIndex < activeQuestions.length - 1 ? (
            <button
              type="button"
              onClick={() => handleNavigate(currentIndex + 1)}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:flex-initial sm:min-w-[140px]"
            >
              Next
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finishQuiz}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 sm:flex-initial sm:min-w-[180px]"
            >
              <Flag className="h-4 w-4" aria-hidden="true" />
              Finish &amp; View Results
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
