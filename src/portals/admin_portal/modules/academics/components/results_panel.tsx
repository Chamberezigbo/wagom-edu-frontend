import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useApproveResultsMutation,
  useGetAdminSheetQuery,
  useGetSubmissionsQuery,
  useReturnResultsMutation,
} from "../api/academics.api";
import type { Submission } from "../academics.types";
import { Card, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

function Sheet({ offeringId }: { offeringId: string }) {
  const { data, isLoading } = useGetAdminSheetQuery(offeringId);
  if (isLoading) return <Loading />;
  return (
    <div className="mt-3 space-y-4">
      {data?.map((g) => (
        <div key={g.programme.id} className="overflow-x-auto">
          <p className="text-sm font-semibold mb-1">
            {g.programme.code} · {g.programme.name}
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                <th className="py-1 pr-3">Matric no.</th>
                <th className="py-1 pr-3">Name</th>
                {g.components.map((c) => (
                  <th key={c.name} className="py-1 px-2 text-center font-medium">
                    {c.name} /{c.weight}
                  </th>
                ))}
                <th className="py-1 px-2 text-center">Total</th>
                <th className="py-1 px-2 text-center">Grade</th>
              </tr>
            </thead>
            <tbody>
              {g.students.map((s) => (
                <tr key={s.registrationId} className="border-b border-gray-100">
                  <td className="py-1 pr-3 font-mono text-xs text-gray-500">{s.matricNo}</td>
                  <td className="py-1 pr-3">{s.name}</td>
                  {g.components.map((c) => (
                    <td key={c.name} className="py-1 px-2 text-center">
                      {s.scores[c.name] ?? "-"}
                    </td>
                  ))}
                  <td className="py-1 px-2 text-center font-semibold">{s.total ?? "-"}</td>
                  <td className="py-1 px-2 text-center font-semibold">{s.grade ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

function Row({ item }: { item: Submission }) {
  const [approve, { isLoading: approving }] = useApproveResultsMutation();
  const [sendBack, { isLoading: returning }] = useReturnResultsMutation();
  const [open, setOpen] = useState(false);
  const [returnNote, setReturnNote] = useState<string | null>(null);

  const pending = item.submitted > 0;

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-52">
          <p className="font-semibold text-gray-900">
            {item.course.code} <span className="font-normal">{item.course.title}</span>
          </p>
          <p className="text-xs text-gray-500">
            {item.semester.session.name} · {item.semester.name} · {item.lecturer?.name ?? "No lecturer"} ·{" "}
            {pending ? `${item.submitted} result${item.submitted === 1 ? "" : "s"} waiting` : `${item.approved} approved`}
          </p>
        </div>
        <GhostButton onClick={() => setOpen((o) => !o)}>{open ? "Hide scores" : "View scores"}</GhostButton>
        {pending && (
          <>
            <GhostButton onClick={() => setReturnNote(returnNote === null ? "" : null)}>Send back</GhostButton>
            <PrimaryButton
              disabled={approving}
              onClick={async () => {
                if (!window.confirm(`Approve the ${item.submitted} results for ${item.course.code}? Students will see them at once.`)) return;
                try {
                  await approve(item.offeringId).unwrap();
                  toast.success("Results approved");
                } catch (e) {
                  toast.error(apiErrorMessage(e));
                }
              }}
            >
              Approve
            </PrimaryButton>
          </>
        )}
      </div>
      {returnNote !== null && (
        <div className="mt-3 flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-64">
            <FormField label="What should the lecturer correct?">
              <input className={inputCls} value={returnNote} onChange={(e) => setReturnNote(e.target.value)} />
            </FormField>
          </div>
          <PrimaryButton
            disabled={returning}
            onClick={async () => {
              try {
                await sendBack({ id: item.offeringId, note: returnNote }).unwrap();
                toast.success("Sent back to the lecturer");
                setReturnNote(null);
              } catch (e) {
                toast.error(apiErrorMessage(e));
              }
            }}
          >
            Send back
          </PrimaryButton>
        </div>
      )}
      {open && <Sheet offeringId={item.offeringId} />}
    </div>
  );
}

export default function ResultsPanel() {
  const [all, setAll] = useState(false);
  const { data, isLoading } = useGetSubmissionsQuery(all);

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Lecturers submit score sheets here. Check them, then approve so students can see their results, or send a sheet back with a note.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Also show courses that are already approved
      </label>
      {isLoading ? (
        <Loading />
      ) : !data?.length ? (
        <Card>
          <p className="text-sm text-gray-500">Nothing is waiting for approval.</p>
        </Card>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
          {data.map((item) => (
            <Row key={item.offeringId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
