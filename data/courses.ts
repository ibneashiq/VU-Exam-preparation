import type { CourseMeta, ExamCategory } from "@/types/quiz";

export const EXAM_CATEGORIES: ExamCategory[] = ["Mid-Term", "Final-Term"];

/**
 * Centralized Course Registry.
 * To add a new course, drop its JSON file into `/data/<term>/`
 * and register an entry here — zero UI changes required.
 */
export const COURSES: CourseMeta[] = [
  {
    id: "edu101-midterm",
    code: "EDU101",
    title: "Foundations of Education",
    category: "Mid-Term",
    totalQuestions: 81,
    dataPath: "/data/midterm/edu101.json",
    examScope: "Lectures 1–18 • Quizzes 1 & 2",
  },
];

export function getCourseById(id: string): CourseMeta | undefined {
  return COURSES.find((course) => course.id === id);
}

export function getCoursesByCategory(category: ExamCategory): CourseMeta[] {
  return COURSES.filter((course) => course.category === category);
}
