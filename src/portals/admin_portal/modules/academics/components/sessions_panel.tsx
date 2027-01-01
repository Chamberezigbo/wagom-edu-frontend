import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useAddOfferingMutation,
  useAssignLecturerMutation,
  useCreateSessionMutation,
  useDeleteOfferingMutation,
  useDeleteSessionMutation,
  useGenerateOfferingsMutation,
  useGetCoursesQuery,
  useGetLecturersQuery,
  useGetOfferingsQuery,
  useGetSessionsQuery,
  useSetCurrentSemesterMutation,
} from "../api/academics.api";
import type { Semester } from "../academics.types";
import { confirmDelete } from "./confirm";
import { Card, DangerButton, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

/** The courses of one semester and who teaches each. */
function Offerings({ semester }: { semester: Semester }) {
  const { data: offerings, isLoading } = useGetOfferingsQuery(semester.id);
  const { data: lecturers } = useGetLecturersQuery();
  const { data: courses } = useGetCoursesQuery();
  const [generate, { isLoading: generating }] = useGenerateOfferingsMutation();
  const [assign] = useAssignLecturerMutation();
  const [add] = useAddOfferingMutation();
  const [remove] = useDeleteOfferingMutation();

  const run = async (work: () => Promise<unknown>, ok?: string) => {
    try {
      await work();
      if (ok) toast.success(ok);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const offered = new Set(offerings?.map((o) => o.course.id));

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2 mb-3">
        <PrimaryButton
          disabled={generating}
          onClick={() =>
            run(async () => {
              const r = await generate(semester.id).unwrap();
              toast.success(r.created > 0 ? `Added ${r.created} course${r.created === 1 ? "" : "s"} from the programme curricula` : "Nothing new to add");
            })
          }
        >
          Add courses from programmes
        </PrimaryButton>
        <select
          className={inputCls + " max-w-xs"}
          value=""
          onChange={(e) => e.target.value && run(() => add({ semesterId: semester.id, courseId: e.target.value }).unwrap(), "Course added")}
          aria-label="Add one course"
        >
          <option value="">+ Add one course</option>
          {courses?.filter((c) => !offered.has(c.id)).map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.title}
            </option>
          ))}
        </select>
      </div>
      {isLoading ? (
        <Loading />
      ) : offerings?.length === 0 ? (
        <p className="text-sm text-gray-500">
          No courses yet. "Add courses from programmes" copies every course placed in semester {semester.number} of any running programme.
        </p>
      ) : (
        <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg">
          {offerings?.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center gap-3 p-3">
              <p className="flex-1 min-w-40 text-sm">
                <span className="font-semibold">{o.course.code}</span> {o.course.title}
              </p>
              <select
                className={inputCls + " max-w-56"}
                value={o.lecturer?.id ?? ""}
                onChange={(e) => run(() => assign({ id: o.id, lecturerId: e.target.value || null }).unwrap(), "Lecturer updated")}
                aria-label={`Lecturer for ${o.course.code}`}
              >
                <option value="">Not assigned</option>
                {lecturers
                  ?.filter((l) => l.active || l.id === o.lecturer?.id)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.title} {l.name}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                aria-label="Remove course from semester"
                className="text-gray-400 hover:text-red-600 cursor-pointer"
                onClick={() => confirmDelete(o.course.code) && run(() => remove(o.id).unwrap())}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NewSession({ onDone }: { onDone: () => void }) {
  const [create, { isLoading }] = useCreateSessionMutation();
  const [name, setName] = useState("");
  const [startDate, setStart] = useState("");
  const [endDate, setEnd] = useState("");
  const [semesterCount, setCount] = useState(2);

  const submit = async () => {
    try {
      await create({ name, startDate, endDate, semesterCount }).unwrap();
      toast.success("Session created");
      onDone();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Card title="New academic session">
      <div className="grid gap-4 md:grid-cols-4">
        <FormField label="Session" hint="e.g. 2025/2026">
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        <FormField label="Starts">
          <input className={inputCls} type="date" value={startDate} onChange={(e) => setStart(e.target.value)} />
        </FormField>
        <FormField label="Ends">
          <input className={inputCls} type="date" value={endDate} onChange={(e) => setEnd(e.target.value)} />
        </FormField>
        <FormField label="Semesters">
          <select className={inputCls} value={semesterCount} onChange={(e) => setCount(Number(e.target.value))}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="flex gap-2 mt-4">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Create session
        </PrimaryButton>
        <GhostButton onClick={onDone}>Cancel</GhostButton>
      </div>
    </Card>
  );
}

export default function SessionsPanel() {
  const { data, isLoading } = useGetSessionsQuery();
  const [setCurrent] = useSetCurrentSemesterMutation();
  const [removeSession] = useDeleteSessionMutation();
  const [creating, setCreating] = useState(false);
  const [openSemester, setOpenSemester] = useState<string | null>(null);

  if (isLoading) return <Loading />;
  if (creating) return <NewSession onDone={() => setCreating(false)} />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Each session has its semesters. Mark the running semester as current, then set which courses are taught and by whom.
      </p>
      <PrimaryButton onClick={() => setCreating(true)}>New session</PrimaryButton>
      {data?.length === 0 && <p className="text-sm text-gray-500">No sessions yet.</p>}
      {data?.map((session) => (
        <Card
          key={session.id}
          title={`${session.name}${session.current ? "  (current)" : ""}`}
          action={
            <DangerButton
              onClick={async () => {
                if (!confirmDelete(`session ${session.name} with all its semesters and course assignments`)) return;
                try {
                  await removeSession(session.id).unwrap();
                } catch (e) {
                  toast.error(apiErrorMessage(e));
                }
              }}
            >
              Delete
            </DangerButton>
          }
        >
          <div className="space-y-3">
            {session.semesters.map((sem) => (
              <div key={sem.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-semibold flex-1">
                    {sem.name}
                    {sem.current && <span className="ml-2 text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Current</span>}
                  </p>
                  {!sem.current && (
                    <GhostButton onClick={() => setCurrent(sem.id).unwrap().then(() => toast.success("Current semester updated"))}>Make current</GhostButton>
                  )}
                  <GhostButton onClick={() => setOpenSemester(openSemester === sem.id ? null : sem.id)}>
                    {openSemester === sem.id ? "Hide courses" : "Courses and lecturers"}
                  </GhostButton>
                </div>
                {openSemester === sem.id && <Offerings semester={sem} />}
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
