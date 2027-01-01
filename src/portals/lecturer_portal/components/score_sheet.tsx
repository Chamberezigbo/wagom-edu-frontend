import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../cms/api/cms.api";
import { useGetSheetQuery, useSaveScoresMutation, useSubmitScoresMutation } from "../api/lecturer.api";
import type { SheetGroup } from "../lecturer.types";

const cell = "w-20 px-2 py-1 border border-gray-300 rounded text-sm text-center disabled:bg-gray-100 disabled:text-gray-500";

const STATUS_STYLE: Record<string, string> = {
  draft: "text-gray-600 bg-gray-100",
  submitted: "text-amber-700 bg-amber-50",
  approved: "text-green-700 bg-green-50",
};

/** One programme's students and score columns. Typing is kept here until Save. */
function Group({ offeringId, group }: { offeringId: string; group: SheetGroup }) {
  const [save, { isLoading: saving }] = useSaveScoresMutation();
  const [edits, setEdits] = useState<Record<string, Record<string, string>>>({});

  const valueOf = (regId: string, name: string, stored: number | null | undefined) =>
    edits[regId]?.[name] ?? (stored === null || stored === undefined ? "" : String(stored));

  const dirty = Object.keys(edits).length > 0;

  const submitSave = async () => {
    const entries = group.students
      .filter((s) => edits[s.registrationId])
      .map((s) => ({
        registrationId: s.registrationId,
        scores: Object.fromEntries(
          group.components.map((c) => {
            const v = valueOf(s.registrationId, c.name, s.scores[c.name]);
            return [c.name, v === "" ? null : Number(v)];
          }),
        ),
      }));
    try {
      const r = await save({ id: offeringId, entries }).unwrap();
      setEdits({});
      toast.success(`Saved ${r.saved} student${r.saved === 1 ? "" : "s"}${r.locked ? ` (${r.locked} already submitted, not changed)` : ""}`);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div className="mb-6 last:mb-0">
      <h3 className="font-semibold text-gray-900 mb-1">
        {group.programme.code} · {group.programme.name}
      </h3>
      {!group.hasScale && <p className="text-sm text-amber-700 mb-2">This programme has no grading scale yet, so grades cannot be worked out. Ask the administrator to set one.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
              <th className="py-2 pr-3">Matric no.</th>
              <th className="py-2 pr-3">Name</th>
              {group.components.map((c) => (
                <th key={c.name} className="py-2 px-1 text-center font-medium">
                  {c.name}
                  <br />
                  <span className="font-normal">/{c.weight}</span>
                </th>
              ))}
              <th className="py-2 px-1 text-center">Total</th>
              <th className="py-2 px-1 text-center">Grade</th>
              <th className="py-2 pl-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {group.students.map((s) => {
              const locked = s.status !== "draft";
              return (
                <tr key={s.registrationId} className="border-b border-gray-100">
                  <td className="py-2 pr-3 font-mono text-xs text-gray-500">{s.matricNo}</td>
                  <td className="py-2 pr-3">
                    {s.name}
                    {s.note && s.status === "draft" && <div className="text-xs text-red-600">Returned: {s.note}</div>}
                  </td>
                  {group.components.map((c) => (
                    <td key={c.name} className="py-2 px-1 text-center">
                      <input
                        className={cell}
                        type="number"
                        min={0}
                        max={c.weight}
                        step="0.5"
                        disabled={locked}
                        aria-label={`${c.name} score for ${s.name}`}
                        value={valueOf(s.registrationId, c.name, s.scores[c.name])}
                        onChange={(e) => setEdits((ed) => ({ ...ed, [s.registrationId]: { ...ed[s.registrationId], [c.name]: e.target.value } }))}
                      />
                    </td>
                  ))}
                  <td className="py-2 px-1 text-center font-semibold">{s.total ?? "-"}</td>
                  <td className="py-2 px-1 text-center font-semibold">{s.grade ?? "-"}</td>
                  <td className="py-2 pl-2">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${STATUS_STYLE[s.status]}`}>{s.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {dirty && (
        <button
          type="button"
          disabled={saving}
          onClick={submitSave}
          className="mt-3 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#D4A34A] hover:bg-[#C09340] disabled:opacity-50 cursor-pointer"
        >
          Save scores
        </button>
      )}
    </div>
  );
}

export default function ScoreSheet({ offeringId }: { offeringId: string }) {
  const { data, isLoading } = useGetSheetQuery(offeringId);
  const [submit, { isLoading: submitting }] = useSubmitScoresMutation();

  const drafts = data?.some((g) => g.students.some((s) => s.status === "draft")) ?? false;

  return (
    <section className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Scores and results</h2>
      <p className="text-sm text-gray-500 mb-4">
        Enter each score out of its maximum and save. When every student is complete, submit the sheet. The administrator approves it before students see their results.
      </p>
      {isLoading ? (
        <p className="text-sm text-gray-500 animate-pulse">Loading...</p>
      ) : !data?.length ? (
        <p className="text-sm text-gray-500">No student has registered for this course yet.</p>
      ) : (
        <>
          {data.map((g) => (
            // keyed by the stored values so a reload after saving resets the typing state
            <Group key={`${g.programme.id}-${JSON.stringify(g.students.map((s) => [s.total, s.status]))}`} offeringId={offeringId} group={g} />
          ))}
          {drafts && (
            <button
              type="button"
              disabled={submitting}
              onClick={async () => {
                if (!window.confirm("Submit these results to the administrator? You cannot change them afterwards unless they are sent back.")) return;
                try {
                  const r = await submit(offeringId).unwrap();
                  toast.success(`Submitted ${r.submitted} result${r.submitted === 1 ? "" : "s"} for approval`);
                } catch (e) {
                  toast.error(apiErrorMessage(e));
                }
              }}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-[#0B2545] border border-[#D4A34A] hover:bg-amber-50 disabled:opacity-50 cursor-pointer"
            >
              Submit for approval
            </button>
          )}
        </>
      )}
    </section>
  );
}
