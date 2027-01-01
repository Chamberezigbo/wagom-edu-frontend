import { useSearchParams } from "react-router-dom";
import ProgrammesPanel from "../components/programmes_panel";
import CoursesPanel from "../components/courses_panel";
import SessionsPanel from "../components/sessions_panel";
import LecturersPanel from "../components/lecturers_panel";
import ResultsPanel from "../components/results_panel";
import StudentsPanel from "../components/students_panel";
import GradingPanel from "../components/grading_panel";

const TABS = [
  { id: "programmes", label: "Programmes", Panel: ProgrammesPanel },
  { id: "courses", label: "Courses", Panel: CoursesPanel },
  { id: "sessions", label: "Sessions & semesters", Panel: SessionsPanel },
  { id: "students", label: "Students", Panel: StudentsPanel },
  { id: "results", label: "Results", Panel: ResultsPanel },
  { id: "lecturers", label: "Lecturers", Panel: LecturersPanel },
  { id: "grading", label: "Grading scales", Panel: GradingPanel },
];

const AcademicsView = () => {
  const [params, setParams] = useSearchParams();
  const active = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];

  return (
    <div className="p-4 md:p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Academics</h1>
      <p className="text-sm text-gray-600 mb-5">Set up programmes, courses, sessions and lecturers.</p>
      <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setParams({ tab: t.id })}
            className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 cursor-pointer ${
              t.id === active.id ? "border-[#D4A34A] text-[#0B2545]" : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <active.Panel />
    </div>
  );
};

export default AcademicsView;
