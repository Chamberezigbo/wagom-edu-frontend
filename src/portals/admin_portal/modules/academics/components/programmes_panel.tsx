import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useDeleteProgrammeMutation,
  useGetAwardsQuery,
  useGetProgrammesQuery,
  useGetScalesQuery,
  useSaveProgrammeMutation,
} from "../api/academics.api";
import { confirmDelete } from "./confirm";
import { Card, DangerButton, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";
import ProgrammeEditor from "./programme_editor";

const duration = (months: number) =>
  months < 12 ? `${months} months` : months % 12 === 0 ? `${months / 12} year${months === 12 ? "" : "s"}` : `${months} months`;

function NewProgramme({ onDone }: { onDone: (id?: string) => void }) {
  const { data: awards } = useGetAwardsQuery();
  const { data: scales } = useGetScalesQuery();
  const [save, { isLoading }] = useSaveProgrammeMutation();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [award, setAward] = useState("Diploma");
  const [months, setMonths] = useState(24);
  const [scaleId, setScaleId] = useState("");

  const submit = async () => {
    try {
      const created = await save({ code, name, award, durationMonths: months, gradingScaleId: scaleId || null }).unwrap();
      toast.success("Programme created. Now set its courses.");
      onDone(created.id);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Card title="New programme">
      <div className="grid gap-4 md:grid-cols-3">
        <FormField label="Code">
          <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="B.TH" />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Name">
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
        <FormField label="Length (months)" hint="Years and semesters are set up from this; you can change them after.">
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
      <div className="flex gap-2 mt-4">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Create programme
        </PrimaryButton>
        <GhostButton onClick={() => onDone()}>Cancel</GhostButton>
      </div>
    </Card>
  );
}

export default function ProgrammesPanel() {
  const { data, isLoading } = useGetProgrammesQuery();
  const [remove] = useDeleteProgrammeMutation();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  if (openId) return <ProgrammeEditor id={openId} onBack={() => setOpenId(null)} />;
  if (creating) {
    return (
      <NewProgramme
        onDone={(id) => {
          setCreating(false);
          if (id) setOpenId(id);
        }}
      />
    );
  }
  if (isLoading) return <Loading />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Every programme the seminary runs. Open one to set its levels (years), how many semesters each has, its courses, grading scale and how scores are made up.
      </p>
      <PrimaryButton onClick={() => setCreating(true)}>New programme</PrimaryButton>
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {data?.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900">
                {p.name} <span className="text-gray-500 font-normal">({p.code})</span>
                {!p.active && <span className="ml-2 text-xs text-red-600">Not running</span>}
              </p>
              <p className="text-xs text-gray-500">
                {p.award} · {duration(p.durationMonths)} · {p._count.levels} level{p._count.levels === 1 ? "" : "s"} ·{" "}
                {p.gradingScale ? p.gradingScale.name : "no grading scale"}
              </p>
            </div>
            <GhostButton onClick={() => setOpenId(p.id)}>Open</GhostButton>
            <DangerButton
              onClick={async () => {
                if (!confirmDelete(p.name)) return;
                try {
                  await remove(p.id).unwrap();
                  toast.success("Deleted");
                } catch (e) {
                  toast.error(apiErrorMessage(e));
                }
              }}
            >
              Delete
            </DangerButton>
          </div>
        ))}
      </div>
    </div>
  );
}
