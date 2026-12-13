export type ExamCategory = "Mid-Term" | "Final-Term";

export interface MCQ {
  id: number;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  verification_note?: string;
}

export interface CourseSource {
  video_id?: string;
  source_id?: string;
  type?: string;
  url?: string;
  title: string;
  status?: string;
  raw_mcqs_count?: number;
  note?: string;
}

export interface CourseDataset {
  course: string;
  exam_type: string;
  total_unique_mcqs: number;
  sources?: CourseSource[];
  mcqs: MCQ[];
}

export interface CourseMeta {
  id: string;
  code: string;
  title: string;
  category: ExamCategory;
  totalQuestions: number;
  dataPath: string;
  examScope?: string;
}

export type QuizMode = "full" | "shuffled" | "incorrect";

export interface QuizSessionState {
  courseId: string;
  questionOrder: number[];
  currentIndex: number;
  answers: Record<number, string>;
  mode: QuizMode;
  completed: boolean;
  updatedAt: number;
  timerEnabled?: boolean;
  totalSecondsAllocated?: number;
  elapsedSeconds?: number;
}

export interface CourseScoreSummary {
  lastScore: number;
  lastTotal: number;
  lastPercentage: number;
  lastAttemptedAt: number;
}
