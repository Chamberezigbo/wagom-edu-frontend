import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { useGetOfferingsQuery } from "../api/lecturer.api";

export default function MyCoursesView() {
  const { data, isLoading, isError } = useGetOfferingsQuery();

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">My courses</h1>
      <p className="text-sm text-gray-600 mb-6">The courses the administrator has assigned to you. Open one to write its outline and share materials.</p>
      {isLoading && <p className="text-sm text-gray-500 animate-pulse">Loading...</p>}
      {isError && <p className="text-sm text-red-600">Your courses could not be loaded.</p>}
      {data?.length === 0 && <p className="text-sm text-gray-500">No courses are assigned to you yet.</p>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((o) => (
          <Link key={o.id} to={`/dashboard/my-courses/${o.id}`} className="block bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition">
            <div className="flex items-center gap-2 text-[#D4A34A] mb-2">
              <BookOpen className="w-5 h-5" />
              <span className="font-semibold">{o.course.code}</span>
              {o.semester.current && <span className="ml-auto text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Current</span>}
            </div>
            <h2 className="font-semibold text-gray-900 mb-1">{o.course.title}</h2>
            <p className="text-xs text-gray-500 mb-3">
              {o.semester.session.name} · {o.semester.name} · {o.course.creditUnits} units
            </p>
            <p className="text-xs text-gray-600">
              {o._count.weeks} outline week{o._count.weeks === 1 ? "" : "s"} · {o._count.materials} material{o._count.materials === 1 ? "" : "s"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
