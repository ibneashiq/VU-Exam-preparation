import type { CourseScoreSummary, QuizSessionState } from "@/types/quiz";

const SESSION_PREFIX = "vu_prep_session_";
const SUMMARY_PREFIX = "vu_prep_summary_";

const listeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string | null; parsed: unknown }>();

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeStorage(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function readCached<T>(key: string): T | null {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    const cached = snapshotCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed as T | null;
    }
    const parsed = raw ? (JSON.parse(raw) as T) : null;
    snapshotCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return null;
  }
}

export function loadQuizSession(
  courseId: string,
  expectedTotal?: number,
  validIds?: Set<number>
): QuizSessionState | null {
  const parsed = readCached<QuizSessionState>(`${SESSION_PREFIX}${courseId}`);
  if (!parsed || !Array.isArray(parsed.questionOrder)) return null;
  if (
    expectedTotal !== undefined &&
    parsed.mode !== "incorrect" &&
    parsed.questionOrder.length !== expectedTotal
  ) {
    return null;
  }
  if (
    validIds &&
    parsed.questionOrder.some((id) => !validIds.has(id))
  ) {
    return null;
  }
  return parsed;
}

export function saveQuizSession(session: QuizSessionState): void {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return;
  }
  try {
    const key = `${SESSION_PREFIX}${session.courseId}`;
    const raw = JSON.stringify(session);
    window.localStorage.setItem(key, raw);
    snapshotCache.set(key, { raw, parsed: session });
    emitChange();
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCourseSummary(
  courseId: string,
  expectedTotal?: number
): CourseScoreSummary | null {
  const parsed = readCached<CourseScoreSummary>(`${SUMMARY_PREFIX}${courseId}`);
  if (!parsed) return null;
  if (expectedTotal !== undefined && parsed.lastTotal > expectedTotal) {
    return null;
  }
  return parsed;
}

export function saveCourseSummary(
  courseId: string,
  summary: CourseScoreSummary
): void {
  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    return;
  }
  try {
    const key = `${SUMMARY_PREFIX}${courseId}`;
    const raw = JSON.stringify(summary);
    window.localStorage.setItem(key, raw);
    snapshotCache.set(key, { raw, parsed: summary });
    emitChange();
  } catch {
    // Ignore
  }
}
