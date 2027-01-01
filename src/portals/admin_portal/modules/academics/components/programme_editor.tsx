import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useGetAwardsQuery,
  useGetCoursesQuery,
  useGetProgrammeQuery,
  useGetScalesQuery,
  useSaveProgrammeMutation,
  useSaveStructureMutation,
} from "../api/academics.api";
import type { AssessmentPart, Course, Level, Programme } from "../academics.types";
import { Card, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

// ---------- details, grading and assessment ----------

function DetailsForm({ programme }: { programme: Programme }) {
  const { data: awards } = useGetAwardsQuery();
  const { data: scales } = useGetScalesQuery();
  const [save, { isLoading }] = useSaveProgrammeMutation();
  const [code, setCode] = useState(programme.code);
  const [name, setName] = useState(programme.name);
  const [award, setAward] = useState(programme.award);
  const [months, setMonths] = useState(programme.durationMonths);
  const [description, setDescription] = useState(programme.description ?? "");
  const [active, setActive] = useState(programme.active);
  const [scaleId, setScaleId] = useState(programme.gradingScaleId ?? "");
  const [parts, setParts] = useState<AssessmentPart[]>(programme.assessment ?? []);

  const total = parts.reduce((sum, p) => sum + (Number(p.weight) || 0), 0);
  const changePart = (i: number, patch: Partial<AssessmentPart>) =>
    setParts((p) => p.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const submit = async () => {
    try {
      await save({
        id: programme.id,
        code,
        name,
        award,
        durationMonths: months,
        description,
        active,
        gradingScaleId: scaleId || null,
        assessment: parts,
      }).unwrap();
      toast.success("Programme details saved");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Card title="Details">
      <div className="grid gap-4 md:grid-cols-3">
        <FormField label="Code">
          <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Programme name">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
        </div>
        <FormField label="Award">
          <select className={inputCls} value={award} onChange={(e) => setAward(e.target.value)}>
            {awards?.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Length (months)" hint="6 = six months, 12 = one year, 48 = four years">
          <input className={inputCls} type="number" min={1} value={months} onChange={(e) => setMonths(Number(e.target.value))} />
        </FormField>
        <FormField label="Grading scale">
          <select className={inputCls} value={scaleId} onChange={(e) => setScaleId(e.target.value)}>
            <option value="">None yet</option>
            {scales?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="mt-4">
        <FormField label="Description">
          <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </FormField>
      </div>

      <div className="mt-5">
        <p className="text-sm font-medium text-gray-700 mb-1">How scores are made up</p>
        <div className="space-y-2">
          {parts.map((p, i) => (
            <div key={i} className="flex gap-2 items-center">
              <input className={inputCls} placeholder="e.g. Test" value={p.name} onChange={(e) => changePart(i, { name: e.target.value })} />
              <input
                className={inputCls + " max-w-24"}
                type="number"
                min={1}
                max={100}
                value={p.weight}
                onChange={(e) => changePart(i, { weight: Number(e.target.value) })}
              />
              <span className="text-sm text-gray-500">%</span>
              <button type="button" aria-label="Remove" className="text-gray-400 hover:text-red-600 cursor-pointer" onClick={() => setParts((x) => x.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-2">
          <GhostButton onClick={() => setParts((x) => [...x, { name: "", weight: 10 }])}>Add part</GhostButton>
          <span className={`text-sm ${total === 100 ? "text-green-700" : "text-red-600"}`}>Total {total}% {total === 100 ? "" : "(must be 100)"}</span>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm mt-5">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Programme is running (its courses are offered each semester)
      </label>
      <div className="mt-4">
        <PrimaryButton onClick={submit} disabled={isLoading || total !== 100}>
          Save details
        </PrimaryButton>
      </div>
    </Card>
  );
}

// ---------- levels, semesters and curriculum ----------

const toLevels = (programme: Programme): Level[] =>
  programme.levels.map((l) => ({
    id: l.id,
    name: l.name,
    semesters: l.semesters,
    courses: l.courses.map((c) => ({ courseId: c.courseId, semesterNumber: c.semesterNumber, type: c.type })),
  }));

function StructureForm({ programme, catalogue }: { programme: Programme; catalogue: Course[] }) {
  const [save, { isLoading }] = useSaveStructureMutation();
  const [levels, setLevels] = useState<Level[]>(() => toLevels(programme));
  const byId = new Map(catalogue.map((c) => [c.id, c]));

  const patchLevel = (i: number, patch: Partial<Level>) => setLevels((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const setSemesters = (i: number, semesters: number) =>
    patchLevel(i, {
      semesters,
      // A course cannot stay in a semester that no longer exists.
      courses: levels[i].courses.map((c) => ({ ...c, semesterNumber: Math.min(c.semesterNumber, semesters) })),
    });

  const addCourse = (i: number, courseId: string, semesterNumber: number) => {
    if (!courseId) return;
    if (levels[i].courses.some((c) => c.courseId === courseId)) return toast.error("That course is already in this level");
    patchLevel(i, { courses: [...levels[i].courses, { courseId, semesterNumber, type: "core" }] });
  };

  const submit = async () => {
    try {
      await save({ id: programme.id, levels }).unwrap();
      toast.success("Curriculum saved");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Card
      title="Levels, semesters and courses"
      action={
        <GhostButton onClick={() => setLevels((ls) => [...ls, { name: `Year ${ls.length + 1}`, semesters: 2, courses: [] }])}>Add level</GhostButton>
      }
    >
      {catalogue.length === 0 && <p className="text-sm text-amber-700 mb-3">Add courses to the catalogue first (Courses tab), then place them here.</p>}
      <div className="space-y-5">
        {levels.map((level, i) => (
          <div key={i} className="border border-gray-200 rounded-xl p-4">
            <div className="flex flex-wrap gap-3 items-end mb-4">
              <div className="flex-1 min-w-40">
                <FormField label="Level name">
                  <input className={inputCls} value={level.name} onChange={(e) => patchLevel(i, { name: e.target.value })} />
                </FormField>
              </div>
              <FormField label="Semesters">
                <select className={inputCls} value={level.semesters} onChange={(e) => setSemesters(i, Number(e.target.value))}>
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </FormField>
              {levels.length > 1 && (
                <GhostButton onClick={() => setLevels((ls) => ls.filter((_, j) => j !== i))}>Remove level</GhostButton>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: level.semesters }, (_, s) => s + 1).map((sem) => {
                const inSem = level.courses.filter((c) => c.semesterNumber === sem);
                return (
                  <div key={sem} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-sm font-semibold text-gray-800 mb-2">
                      Semester {sem}{" "}
                      <span className="font-normal text-gray-500">
                        · {inSem.reduce((sum, c) => sum + (byId.get(c.courseId)?.creditUnits ?? 0), 0)} units
                      </span>
                    </p>
                    <ul className="space-y-1 mb-2">
                      {inSem.map((c) => (
                        <li key={c.courseId} className="flex items-center gap-2 text-sm">
                          <span className="flex-1 min-w-0 truncate">
                            {byId.get(c.courseId)?.code} {byId.get(c.courseId)?.title}
                          </span>
                          <select
                            className="text-xs border border-gray-300 rounded px-1 py-0.5 bg-white"
                            value={c.type}
                            onChange={(e) =>
                              patchLevel(i, {
                                courses: level.courses.map((x) => (x.courseId === c.courseId ? { ...x, type: e.target.value as "core" | "elective" } : x)),
                              })
                            }
                          >
                            <option value="core">Core</option>
                            <option value="elective">Elective</option>
                          </select>
                          <button
                            type="button"
                            aria-label="Remove course"
                            className="text-gray-400 hover:text-red-600 cursor-pointer"
                            onClick={() => patchLevel(i, { courses: level.courses.filter((x) => x.courseId !== c.courseId) })}
                          >
                            ✕
                          </button>
                        </li>
                      ))}
                      {inSem.length === 0 && <li className="text-xs text-gray-500">No courses yet</li>}
                    </ul>
                    <select
                      className={inputCls}
                      value=""
                      onChange={(e) => addCourse(i, e.target.value, sem)}
                      aria-label={`Add a course to semester ${sem}`}
                    >
                      <option value="">+ Add a course</option>
                      {catalogue
                        .filter((c) => !level.courses.some((x) => x.courseId === c.id))
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.code} - {c.title}
                          </option>
                        ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Save curriculum
        </PrimaryButton>
      </div>
    </Card>
  );
}

export default function ProgrammeEditor({ id, onBack }: { id: string; onBack: () => void }) {
  const { data: programme, isLoading } = useGetProgrammeQuery(id);
  const { data: catalogue } = useGetCoursesQuery();

  if (isLoading || !programme || !catalogue) return <Loading />;

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <GhostButton onClick={onBack}>← All programmes</GhostButton>
        <h2 className="text-xl font-bold text-gray-900">
          {programme.code} · {programme.name}
        </h2>
      </div>
      <DetailsForm key={`d-${programme.id}-${JSON.stringify([programme.code, programme.name, programme.gradingScaleId, programme.assessment, programme.active])}`} programme={programme} />
      <StructureForm key={`s-${programme.id}-${programme.levels.map((l) => l.id).join()}-${catalogue.length}`} programme={programme} catalogue={catalogue} />
    </div>
  );
}
