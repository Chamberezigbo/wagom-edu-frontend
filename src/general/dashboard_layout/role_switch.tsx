import { useSelector } from "react-redux";
import MyCoursesView from "../../portals/lecturer_portal/view/my_courses.view";
import CourseEditorView from "../../portals/lecturer_portal/view/course_editor.view";
import MyCoursesStudentView from "../../portals/student_portal/modules/academics/view/my_courses.view";
import StudentCourseDetailView from "../../portals/student_portal/modules/academics/view/course_detail.view";

const useRole = () => useSelector((state: { auth: { user: { role: string } | null } }) => state.auth.user?.role);

/** The same address shows a lecturer their teaching and a student their studies. */
export function MyCoursesSwitch() {
  const role = useRole();
  if (role === "lecturer") return <MyCoursesView />;
  if (role === "student") return <MyCoursesStudentView />;
  return null;
}

export function CourseDetailSwitch() {
  const role = useRole();
  if (role === "lecturer") return <CourseEditorView />;
  if (role === "student") return <StudentCourseDetailView />;
  return null;
}
