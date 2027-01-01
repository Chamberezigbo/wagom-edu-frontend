import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useDeleteScaleMutation,
  useGetScalesQuery,
  useSaveScaleMutation,
} from "../api/academics.api";
import type { GradeBand, GradingScale } from "../academics.types";
import { confirmDelete } from "./confirm";
import { Card, DangerButton, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

const BLANK: GradeBand[] = [
  { min: 50, letter: "P", points: 1, remark: "Pass" },
  { min: 0, letter: "F", points: 0, remark: "Fail" },
];

function ScaleForm({ scale, onDone }: { scale?: GradingScale; onDone: () => void }) {
  const [save, { isLoading }] = useSaveScaleMutation();
  const [name, setName] = useState(scale?.name ?? "");
  const [bands, setBands] = useState<GradeBand[]>(scale?.bands ?? BLANK);

  const change = (i: number, patch: Partial<GradeBand>) => setBands((b) => b.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  const submit = async () => {
    try {
      await save({ id: scale?.id, name, bands }).unwrap();
      toast.success("Grading scale saved");
      onDone();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div className="space-y-4">
      <FormField label="Scale name">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Standard 5-point" />
      </FormField>
      <div className="space-y-2">
        <div className="grid grid-cols-[80px_80px_80px_1fr_40px] gap-2 text-xs font-medium text-gray-500">
          <span>From score</span>
          <span>Grade</span>
          <span>Points</span>
          <span>Remark</span>
          <span />
        </div>
        {bands.map((b, i) => (
          <div key={i} className="grid grid-cols-[80px_80px_80px_1fr_40px] gap-2">
            <input className={inputCls} type="number" min={0} max={100} value={b.min} onChange={(e) => change(i, { min: Number(e.target.value) })} />
            <input className={inputCls} value={b.letter} onChange={(e) => change(i, { letter: e.target.value })} />
            <input className={inputCls} type="number" min={0} step="0.5" value={b.points} onChange={(e) => change(i, { points: Number(e.target.value) })} />
            <input className={inputCls} value={b.remark} onChange={(e) => change(i, { remark: e.target.value })} />
            <button
              type="button"
              aria-label="Remove grade"
              className="text-gray-400 hover:text-red-600 cursor-pointer"
              onClick={() => setBands((x) => x.filter((_, j) => j !== i))}
            >
              ✕
            </button>
          </div>
        ))}
        <GhostButton onClick={() => setBands((x) => [...x, { min: 0, letter: "", points: 0, remark: "" }])}>Add grade</GhostButton>
        <p className="text-xs text-gray-500">A score gets the highest grade whose "from score" it reaches. The lowest grade must start at 0.</p>
      </div>
      <div className="flex gap-2">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Save scale
        </PrimaryButton>
        <GhostButton onClick={onDone}>Cancel</GhostButton>
      </div>
    </div>
  );
}

export default function GradingPanel() {
  const { data, isLoading } = useGetScalesQuery();
  const [remove] = useDeleteScaleMutation();
  const [editing, setEditing] = useState<GradingScale | "new" | null>(null);

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        A grading scale turns a score into a letter and grade points. Each programme picks the scale it uses.
      </p>
      {editing ? (
        <Card title={editing === "new" ? "New grading scale" : `Edit ${editing.name}`}>
          <ScaleForm key={editing === "new" ? "new" : editing.id} scale={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />
        </Card>
      ) : (
        <>
          <PrimaryButton onClick={() => setEditing("new")}>New grading scale</PrimaryButton>
          <div className="grid gap-4 md:grid-cols-2">
            {data?.map((s) => (
              <Card
                key={s.id}
                title={s.name}
                action={
                  <span className="text-xs text-gray-500">
                    Used by {s._count?.programmes ?? 0} programme{s._count?.programmes === 1 ? "" : "s"}
                  </span>
                }
              >
                <table className="w-full text-sm mb-4">
                  <tbody>
                    {s.bands.map((b) => (
                      <tr key={b.min} className="border-b border-gray-100 last:border-0">
                        <td className="py-1 text-gray-500 w-20">{b.min}+</td>
                        <td className="py-1 font-semibold w-12">{b.letter}</td>
                        <td className="py-1 w-12">{b.points}</td>
                        <td className="py-1 text-gray-600">{b.remark}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="flex gap-2">
                  <GhostButton onClick={() => setEditing(s)}>Edit</GhostButton>
                  <DangerButton
                    onClick={async () => {
                      if (!confirmDelete(`the scale "${s.name}"`)) return;
                      try {
                        await remove(s.id).unwrap();
                        toast.success("Deleted");
                      } catch (e) {
                        toast.error(apiErrorMessage(e));
                      }
                    }}
                  >
                    Delete
                  </DangerButton>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
