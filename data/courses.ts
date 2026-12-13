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
  {
    id: "edu201-midterm",
    code: "EDU201",
    title: "Learning Theories",
    category: "Mid-Term",
    totalQuestions: 108,
    dataPath: "/data/midterm/edu201.json",
    examScope: "Quizzes 1 & 2 Bank",
  },
  {
    id: "edu301-midterm",
    code: "EDU301",
    title: "General Methods of Teaching",
    category: "Mid-Term",
    totalQuestions: 136,
    dataPath: "/data/midterm/edu301.json",
    examScope: "Quizzes 1 & 2 • Top 100 Repeated Bank",
  },
  {
    id: "edu402-midterm",
    code: "EDU402",
    title: "Curriculum Development",
    category: "Mid-Term",
    totalQuestions: 149,
    dataPath: "/data/midterm/edu402.json",
    examScope: "Lessons 1–23 • Topics 1–131",
  },
  {
    id: "edu405-midterm",
    code: "EDU405",
    title: "Classroom Assessment",
    category: "Mid-Term",
    totalQuestions: 136,
    dataPath: "/data/midterm/edu405.json",
    examScope: "Topics 1–30 • Lectures 1–7",
  },
];

export function getCourseById(id: string): CourseMeta | undefined {
  return COURSES.find((course) => course.id === id);
}

export function getCoursesByCategory(category: ExamCategory): CourseMeta[] {
  return COURSES.filter((course) => course.category === category);
}
