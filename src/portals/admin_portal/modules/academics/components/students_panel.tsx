import { useState } from "react";
import { toast } from "sonner";
import { downloadPdf } from "../../../../../utils/download_pdf";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useEnrolStudentMutation,
  useGetApplicantsQuery,
  useGetProgrammeQuery,
  useGetProgrammesQuery,
  useGetStudentsQuery,
  useResetStudentPasswordMutation,
  useUpdateStudentMutation,
} from "../api/academics.api";
import type { StudentRow } from "../academics.types";
import { Card, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

/** Shown once: the password is not stored in readable form, so it cannot be looked up later. */
function PasswordNotice({ title, lines, onClose }: { title: string; lines: [string, string][]; onClose: () => void }) {
  const text = lines.map(([k, v]) => `${k}: ${v}`).join("\n");
  return (
    <div className="bg-amber-50 border border-amber-300 rounded-xl p-5">
      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-700 mb-3">Write these down or copy them now and give them to the student. The password cannot be shown again (you can generate a new one).</p>
      <dl className="grid grid-cols-[120px_1fr] gap-1 text-sm mb-4">
        {lines.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-gray-600">{k}</dt>
            <dd className="font-mono font-semibold select-all">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <PrimaryButton onClick={() => navigator.clipboard.writeText(text).then(() => toast.success("Copied"))}>Copy</PrimaryButton>
        <GhostButton onClick={onClose}>Done</GhostButton>
      </div>
    </div>
  );
}

function Applicants({ onEnrolled }: { onEnrolled: (n: { title: string; lines: [string, string][] }) => void }) {
  const { data: applicants, isLoading } = useGetApplicantsQuery();
  const { data: programmes } = useGetProgrammesQuery();
  const [enrol, { isLoading: enrolling }] = useEnrolStudentMutation();
  const [chosen, setChosen] = useState<Record<string, string>>({});

  if (isLoading) return <Loading />;
  if (!applicants?.length) return <p className="text-sm text-gray-500">No approved applicants are waiting. Approve applications in the Application section first.</p>;

  return (
    <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
      {applicants.map((a) => {
        const programmeId = chosen[a.id] ?? a.suggestedProgrammeIds[0] ?? "";
        return (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1 min-w-52">
              <p className="font-semibold text-gray-900">
                {a.firstname} {a.surname}
              </p>
              <p className="text-xs text-gray-500">
                {a.email} · applied for {a.programmeChoice} ({a.programmeLevel})
              </p>
            </div>
            <select
              className={inputCls + " max-w-72"}
              value={programmeId}
              onChange={(e) => setChosen((c) => ({ ...c, [a.id]: e.target.value }))}
              aria-label={`Programme for ${a.firstname} ${a.surname}`}
            >
              <option value="">Choose programme</option>
              {programmes
                ?.filter((p) => p.active)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} · {p.name}
                  </option>
                ))}
            </select>
            <PrimaryButton
              disabled={!programmeId || enrolling}
              onClick={async () => {
                try {
                  const r = await enrol({ admissionId: a.id, programmeId }).unwrap();
                  onEnrolled({
                    title: `${a.firstname} ${a.surname} is enrolled`,
                    lines: [
                      ["Matric number", r.student.matricNo],
                      ["Email (login)", r.student.admission.email],
                      ["Password", r.password],
                    ],
                  });
                } catch (e) {
                  toast.error(apiErrorMessage(e));
                }
              }}
            >
              Enrol
            </PrimaryButton>
          </div>
        );
      })}
    </div>
  );
}

function StudentEditor({ student, onClose }: { student: StudentRow; onClose: () => void }) {
  const { data: programme } = useGetProgrammeQuery(student.programme.id);
  const [update, { isLoading }] = useUpdateStudentMutation();
  const [levelId, setLevelId] = useState(student.level.id);
  const [status, setStatus] = useState(student.status);

  return (
    <Card title={`${student.admission.firstname} ${student.admission.surname} · ${student.matricNo}`}>
      <div className="grid gap-4 md:grid-cols-2 mb-4">
        <FormField label="Level" hint="Move a student up a level at the start of a new session.">
          <select className={inputCls} value={levelId} onChange={(e) => setLevelId(e.target.value)}>
            {programme?.levels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Status" hint="Suspended and withdrawn students cannot log in.">
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as StudentRow["status"])}>
            {["active", "suspended", "graduated", "withdrawn"].map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="flex gap-2">
        <PrimaryButton
          disabled={isLoading}
          onClick={async () => {
            try {
              await update({ id: student.id, programmeId: student.programme.id, levelId, status }).unwrap();
              toast.success("Student updated");
              onClose();
            } catch (e) {
              toast.error(apiErrorMessage(e));
            }
          }}
        >
          Save
        </PrimaryButton>
        <GhostButton onClick={onClose}>Cancel</GhostButton>
      </div>
    </Card>
  );
}

export default function StudentsPanel() {
  const [search, setSearch] = useState("");
  const { data: students, isLoading } = useGetStudentsQuery({ search: search || undefined });
  const [reset] = useResetStudentPasswordMutation();
  const [notice, setNotice] = useState<{ title: string; lines: [string, string][] } | null>(null);
  const [editing, setEditing] = useState<StudentRow | null>(null);

  return (
    <div className="space-y-6">
      {notice && <PasswordNotice {...notice} onClose={() => setNotice(null)} />}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Approved applicants waiting to be enrolled</h2>
        <p className="text-sm text-gray-600">
          Pick the programme (we suggest one from what the applicant asked for) and enrol. This creates the matric number and the login password.
        </p>
        <Applicants onEnrolled={setNotice} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Students</h2>
        {editing ? (
          <StudentEditor key={editing.id} student={editing} onClose={() => setEditing(null)} />
        ) : (
          <>
            <input className={inputCls + " max-w-xs"} placeholder="Search name, email or matric number" value={search} onChange={(e) => setSearch(e.target.value)} />
            {isLoading ? (
              <Loading />
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
                {students?.length === 0 && <p className="p-5 text-sm text-gray-500">No students yet.</p>}
                {students?.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center gap-3 p-4">
                    <div className="flex-1 min-w-52">
                      <p className="font-semibold text-gray-900">
                        {s.admission.firstname} {s.admission.surname}
                        {s.status !== "active" && <span className="ml-2 text-xs font-medium text-red-600 capitalize">{s.status}</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {s.matricNo} · {s.programme.code} · {s.level.name} · {s._count.registrations} course registration{s._count.registrations === 1 ? "" : "s"}
                      </p>
                    </div>
                    <GhostButton onClick={() => setEditing(s)}>Level & status</GhostButton>
                    <GhostButton onClick={() => downloadPdf(`/admin/academics/students/${s.id}/transcript`, "transcript.pdf").catch((e) => toast.error(e.message))}>
                      Transcript
                    </GhostButton>
                    <GhostButton
                      onClick={async () => {
                        if (!window.confirm(`Generate a new password for ${s.admission.firstname}? The old one stops working.`)) return;
                        try {
                          const r = await reset(s.id).unwrap();
                          setNotice({
                            title: `New password for ${s.admission.firstname} ${s.admission.surname}`,
                            lines: [
                              ["Email (login)", s.admission.email],
                              ["Password", r.password],
                            ],
                          });
                        } catch (e) {
                          toast.error(apiErrorMessage(e));
                        }
                      }}
                    >
                      New password
                    </GhostButton>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
