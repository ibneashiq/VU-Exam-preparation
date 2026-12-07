import fs from "node:fs/promises";
import path from "node:path";
import type { CourseDataset, CourseMeta } from "@/types/quiz";

export async function loadCourseDataset(
  course: CourseMeta
): Promise<CourseDataset> {
  "use cache";
  const relativeToData = course.dataPath.replace(/^\/?data\//, "");
  const fullPath = path.join(process.cwd(), "data", relativeToData);
  const raw = await fs.readFile(fullPath, "utf-8");
  return JSON.parse(raw) as CourseDataset;
}
