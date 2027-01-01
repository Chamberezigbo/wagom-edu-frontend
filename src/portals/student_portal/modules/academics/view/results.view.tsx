import { toast } from "sonner";
import { downloadPdf } from "../../../../../utils/download_pdf";
import { useGetResultsQuery } from "../api/student_academics.api";

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-4">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-2xl font-bold text-[#0B2545]">{value}</p>
  </div>
);

export default function ResultsView() {
  const { data, isLoading, isError } = useGetResultsQuery();

  if (isLoading) return <p className="p-6 text-sm text-gray-500 animate-pulse">Loading...</p>;
  if (isError || !data) return <p className="p-6 text-sm text-red-600">Your results could not be loaded.</p>;

  return (
    <div className="p-4 md:p-6 max-w-4xl space-y-5 font-inter">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My results</h1>
        <p className="text-sm text-gray-600">Only results the administrator has approved are shown.</p>
        <button
          type="button"
          onClick={() => downloadPdf("/students/academics/transcript", "transcript.pdf").catch((e) => toast.error(e.message))}
          className="mt-3 px-4 py-2 rounded-lg text-sm font-semibold text-[#0B2545] border border-[#D4A34A] hover:bg-amber-50 cursor-pointer"
        >
          Download transcript (PDF)
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="CGPA" value={data.cgpa.toFixed(2)} />
        <Stat label="Units passed" value={data.unitsPassed} />
        <Stat label="Units attempted" value={data.unitsAttempted} />
        <Stat label="Carryovers" value={data.carryover.length} />
      </div>

      {data.carryover.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
          <p className="font-semibold text-red-800 mb-1">Carryover courses (to repeat)</p>
          <p className="text-red-700">{data.carryover.map((c) => `${c.code} ${c.title}`).join(", ")}</p>
        </div>
      )}

      {data.semesters.length === 0 && <p className="text-gray-600">No approved results yet.</p>}

      {data.semesters.map((s) => (
        <section key={`${s.session}-${s.semester}`} className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between items-baseline mb-3">
            <h2 className="text-lg font-semibold">
              {s.session} · {s.semester}
            </h2>
            <p className="text-sm text-gray-600">
              GPA <span className="font-bold text-[#0B2545]">{s.gpa.toFixed(2)}</span> · {s.units} units
            </p>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                <th className="py-2">Course</th>
                <th className="py-2 text-center">Units</th>
                <th className="py-2 text-center">Score</th>
                <th className="py-2 text-center">Grade</th>
              </tr>
            </thead>
            <tbody>
              {s.courses.map((c) => (
                <tr key={c.code} className="border-b border-gray-100">
                  <td className="py-2">
                    <span className="font-semibold">{c.code}</span> {c.title}
                  </td>
                  <td className="py-2 text-center">{c.units}</td>
                  <td className="py-2 text-center">{c.total}</td>
                  <td className={`py-2 text-center font-semibold ${c.passed ? "" : "text-red-600"}`}>{c.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
