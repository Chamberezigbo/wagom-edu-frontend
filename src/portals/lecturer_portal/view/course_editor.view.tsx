import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../cms/api/cms.api";
import {
  useAddMaterialMutation,
  useDeleteMaterialMutation,
  useGetClassListQuery,
  useGetOfferingQuery,
  useSaveOutlineMutation,
} from "../api/lecturer.api";
import ScoreSheet from "../components/score_sheet";
import type { OfferingDetail } from "../lecturer.types";

const input =
  "w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A34A] focus:border-transparent bg-white";
const gold = "px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#D4A34A] hover:bg-[#C09340] disabled:opacity-50 cursor-pointer";
const ghost = "px-3 py-2 rounded-lg text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 cursor-pointer";

const KINDS = [
  { value: "link", label: "Link" },
  { value: "document", label: "Document" },
  { value: "slides", label: "Slides" },
  { value: "video", label: "Video" },
  { value: "reading", label: "Reading" },
];

function Outline({ offering }: { offering: OfferingDetail }) {
  const [save, { isLoading }] = useSaveOutlineMutation();
  const [overview, setOverview] = useState(offering.overview ?? "");
  const [weeks, setWeeks] = useState(offering.weeks.map((w) => ({ topic: w.topic, details: w.details ?? "" })));

  const change = (i: number, patch: Partial<{ topic: string; details: string }>) =>
    setWeeks((w) => w.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const submit = async () => {
    try {
      await save({ id: offering.id, overview, weeks }).unwrap();
      toast.success("Outline saved");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Course outline</h2>
      <label className="block text-sm font-medium text-gray-700 mb-1">Overview</label>
      <textarea className={input} rows={5} value={overview} onChange={(e) => setOverview(e.target.value)} placeholder="What the course covers, how it is taught and assessed." />

      <h3 className="text-sm font-medium text-gray-700 mt-5 mb-2">Weekly topics</h3>
      <div className="space-y-3">
        {weeks.map((w, i) => (
          <div key={i} className="flex gap-3 items-start">
            <span className="mt-2 w-16 shrink-0 text-sm font-semibold text-gray-500">Week {i + 1}</span>
            <div className="flex-1 space-y-2">
              <input className={input} placeholder="Topic" value={w.topic} onChange={(e) => change(i, { topic: e.target.value })} />
              <textarea className={input} rows={2} placeholder="Details (optional)" value={w.details} onChange={(e) => change(i, { details: e.target.value })} />
            </div>
            <button type="button" aria-label={`Remove week ${i + 1}`} className="mt-2 text-gray-400 hover:text-red-600 cursor-pointer" onClick={() => setWeeks((x) => x.filter((_, j) => j !== i))}>
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-4">
        <button type="button" className={ghost} onClick={() => setWeeks((w) => [...w, { topic: "", details: "" }])}>
          Add week
        </button>
        <button type="button" className={gold} disabled={isLoading} onClick={submit}>
          Save outline
        </button>
      </div>
    </section>
  );
}

function Materials({ offering }: { offering: OfferingDetail }) {
  const [add, { isLoading }] = useAddMaterialMutation();
  const [remove] = useDeleteMaterialMutation();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState("link");
  const [week, setWeek] = useState("");

  const submit = async () => {
    try {
      await add({ offeringId: offering.id, title, url, kind, weekNumber: week ? Number(week) : null }).unwrap();
      toast.success("Material shared");
      setTitle("");
      setUrl("");
      setWeek("");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Materials</h2>
      <p className="text-sm text-gray-500 mb-4">Share links to notes, slides, videos or readings (Google Drive, YouTube, a website...).</p>

      <div className="grid gap-3 md:grid-cols-[1fr_1.4fr_130px_130px_auto] mb-5">
        <input className={input} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={input} placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} />
        <select className={input} value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Kind">
          {KINDS.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
        <select className={input} value={week} onChange={(e) => setWeek(e.target.value)} aria-label="Week">
          <option value="">Whole course</option>
          {offering.weeks.map((w) => (
            <option key={w.number} value={w.number}>
              Week {w.number}
            </option>
          ))}
        </select>
        <button type="button" className={gold} disabled={isLoading} onClick={submit}>
          Share
        </button>
      </div>

      {offering.materials.length === 0 ? (
        <p className="text-sm text-gray-500">Nothing shared yet.</p>
      ) : (
        <ul className="divide-y divide-gray-100 border border-gray-200 rounded-lg">
          {offering.materials.map((m) => (
            <li key={m.id} className="flex items-center gap-3 p-3 text-sm">
              <span className="text-xs uppercase tracking-wide text-gray-500 w-16 shrink-0">{m.kind}</span>
              <a href={m.url} target="_blank" rel="noreferrer noopener" className="flex-1 min-w-0 truncate text-[#0B2545] underline">
                {m.title}
              </a>
              <span className="text-xs text-gray-500">{m.weekNumber ? `Week ${m.weekNumber}` : "Whole course"}</span>
              <button
                type="button"
                aria-label={`Remove ${m.title}`}
                className="text-gray-400 hover:text-red-600 cursor-pointer"
                onClick={() => window.confirm(`Remove "${m.title}"?`) && remove({ id: m.id, offeringId: offering.id })}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ClassList({ offeringId }: { offeringId: string }) {
  const { data } = useGetClassListQuery(offeringId);
  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-3">Students registered ({data?.length ?? 0})</h2>
      {!data?.length ? (
        <p className="text-sm text-gray-500">No student has registered for this course yet.</p>
      ) : (
        <ol className="text-sm divide-y divide-gray-100 border border-gray-200 rounded-lg">
          {data.map((s) => (
            <li key={s.studentId} className="flex gap-4 p-2.5">
              <span className="w-40 font-mono text-gray-500">{s.matricNo}</span>
              <span>
                {s.surname} {s.firstname} {s.otherNames ?? ""}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function CourseEditorView() {
  const { id = "" } = useParams();
  const { data, isLoading, isError } = useGetOfferingQuery(id);

  if (isLoading) return <p className="p-6 text-sm text-gray-500 animate-pulse">Loading...</p>;
  if (isError || !data) return <p className="p-6 text-sm text-red-600">This course could not be found, or it is not assigned to you.</p>;

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-4xl">
      <div>
        <Link to="/dashboard/my-courses" className="text-sm text-gray-500 hover:text-gray-800">
          ← My courses
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          {data.course.code} · {data.course.title}
        </h1>
        <p className="text-sm text-gray-600">
          {data.semester.session.name} · {data.semester.name} · {data.course.creditUnits} units
          {data.course.prerequisites.length > 0 && ` · needs ${data.course.prerequisites.map((p) => p.code).join(", ")}`}
        </p>
      </div>
      {/* keyed so a saved outline reloads the form with the stored values */}
      <Outline key={`o-${data.id}-${data.weeks.length}`} offering={data} />
      <Materials offering={data} />
      <ScoreSheet offeringId={data.id} />
      <ClassList offeringId={data.id} />
    </div>
  );
}
