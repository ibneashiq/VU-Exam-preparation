import { COURSES } from "@/data/courses";
import { CourseDirectory } from "@/components/CourseDirectory";

export default function HomePage() {
  return <CourseDirectory courses={COURSES} />;
}
