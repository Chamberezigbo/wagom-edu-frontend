import { Link, useParams } from "react-router-dom";
import { useGetMyCourseQuery, type CourseDetail } from "../api/student_academics.api";

function MaterialList({ items }: { items: CourseDetail["materials"] }) {
  return (
    <ul className="space-y-1">
      {items.map((m) => (
        <li key={m.id} className="text-sm">
          <span className="text-xs uppercase tracking-wide text-gray-500 mr-2">{m.kind}</span>
          <a href={m.url} target="_blank" rel="noreferrer noopener" className="text-[#0B2545] underline">
            {m.title}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function StudentCourseDetailView() {
  const { id = "" } = useParams();
  const { data, isLoading, isError } = useGetMyCourseQuery(id);

  if (isLoading) return <p className="p-6 text-sm text-gray-500 animate-pulse">Loading...</p>;
  if (isError || !data) return <p className="p-6 text-sm text-red-600">This course could not be found, or you are not registered for it.</p>;

  const wholeCourse = data.materials.filter((m) => m.weekNumber === null);

  return (
    <div className="p-4 md:p-6 max-w-4xl space-y-5 font-inter">
      <div>
        <Link to="/dashboard/my-courses" className="text-sm text-gray-500 hover:text-gray-800">
          ← My courses
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          {data.course.code} · {data.course.title}
        </h1>
        <p className="text-sm text-gray-600">
          {data.semester.session.name} · {data.semester.name} · {data.course.creditUnits} units
          {data.lecturer && ` · ${data.lecturer.title ?? ""} ${data.lecturer.name}`}
        </p>
      </div>

      {data.overview && (
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold mb-2">About this course</h2>
          <p className="text-sm text-gray-700 whitespace-pre-line">{data.overview}</p>
        </section>
      )}

      {wholeCourse.length > 0 && (
        <section className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold mb-2">Course materials</h2>
          <MaterialList items={wholeCourse} />
        </section>
      )}

      <section className="bg-white rounded-xl border border-gray-200 p-5">
        <h2 className="text-lg font-semibold mb-3">Week by week</h2>
        {data.weeks.length === 0 ? (
          <p className="text-sm text-gray-500">Your lecturer has not posted the outline yet.</p>
        ) : (
          <div className="space-y-4">
            {data.weeks.map((w) => {
              const items = data.materials.filter((m) => m.weekNumber === w.number);
              return (
                <div key={w.number} className="border-l-4 border-[#D4A34A] pl-4">
                  <p className="font-semibold text-gray-900">
                    Week {w.number}: {w.topic}
                  </p>
                  {w.details && <p className="text-sm text-gray-600 whitespace-pre-line">{w.details}</p>}
                  {items.length > 0 && (
                    <div className="mt-2">
                      <MaterialList items={items} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
