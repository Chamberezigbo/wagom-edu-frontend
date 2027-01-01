import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useGetMyCoursesQuery } from "../api/student_academics.api";

export default function MyCoursesStudentView() {
  const { data, isLoading, isError } = useGetMyCoursesQuery();

  return (
    <div className="p-4 md:p-6 font-inter">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My courses</h1>
      <p className="text-sm text-gray-600 mb-6">Open a course to see its outline and the materials your lecturer shared.</p>
      {isLoading && <p className="text-sm text-gray-500 animate-pulse">Loading...</p>}
      {isError && <p className="text-sm text-red-600">Your courses could not be loaded.</p>}
      {data?.length === 0 && (
        <p className="text-sm text-gray-600">
          You have not registered for any course yet. <Link className="underline text-[#0B2545]" to="/dashboard/registration">Register now</Link>.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((c) => (
          <Link key={c.offeringId} to={`/dashboard/my-courses/${c.offeringId}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition">
            <div className="flex items-center gap-2 text-[#D4A34A] mb-2">
              <BookOpen className="w-5 h-5" />
              <span className="font-semibold">{c.course.code}</span>
              {c.semester.current && <span className="ml-auto text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Current</span>}
            </div>
            <h2 className="font-semibold text-gray-900 mb-1">{c.course.title}</h2>
            <p className="text-xs text-gray-500 mb-2">
              {c.semester.session.name} · {c.semester.name} · {c.course.creditUnits} units
            </p>
            <p className="text-xs text-gray-600">
              {c.lecturer ? `${c.lecturer.title ?? ""} ${c.lecturer.name}` : "Lecturer not assigned yet"} · {c._count.materials} material{c._count.materials === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
