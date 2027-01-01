import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import { useDeleteLecturerMutation, useGetLecturersQuery, useSaveLecturerMutation } from "../api/academics.api";
import type { Lecturer } from "../academics.types";
import { confirmDelete } from "./confirm";
import { Card, DangerButton, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

function LecturerForm({ lecturer, onDone }: { lecturer?: Lecturer; onDone: () => void }) {
  const [save, { isLoading }] = useSaveLecturerMutation();
  const [name, setName] = useState(lecturer?.name ?? "");
  const [title, setTitle] = useState(lecturer?.title ?? "");
  const [email, setEmail] = useState(lecturer?.email ?? "");
  const [phone, setPhone] = useState(lecturer?.phone ?? "");
  const [active, setActive] = useState(lecturer?.active ?? true);
  const [password, setPassword] = useState("");

  const submit = async () => {
    try {
      await save({ id: lecturer?.id, name, title, email, phone, active, ...(password ? { password } : {}) }).unwrap();
      toast.success("Lecturer saved");
      onDone();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <FormField label="Title" hint="e.g. Dr., Rev., Prof.">
          <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Full name">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
          </FormField>
        </div>
        <FormField label="Email (used to log in)">
          <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </FormField>
        <FormField label="Phone">
          <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </FormField>
        <FormField
          label={lecturer ? "New password" : "First password"}
          hint={lecturer ? "Leave empty to keep the current password." : "At least 8 characters. Share it with the lecturer."}
        >
          <input className={inputCls} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </FormField>
      </div>
      {lecturer && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Can log in
        </label>
      )}
      <div className="flex gap-2">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Save lecturer
        </PrimaryButton>
        <GhostButton onClick={onDone}>Cancel</GhostButton>
      </div>
    </div>
  );
}

export default function LecturersPanel() {
  const { data, isLoading } = useGetLecturersQuery();
  const [remove] = useDeleteLecturerMutation();
  const [editing, setEditing] = useState<Lecturer | "new" | null>(null);

  if (isLoading) return <Loading />;

  if (editing) {
    return (
      <Card title={editing === "new" ? "New lecturer" : `Edit ${editing.name}`}>
        <LecturerForm key={editing === "new" ? "new" : editing.id} lecturer={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Lecturers log in with their email and the password you set. They only see the courses assigned to them.
      </p>
      <PrimaryButton onClick={() => setEditing("new")}>New lecturer</PrimaryButton>
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {data?.length === 0 && <p className="p-5 text-sm text-gray-500">No lecturers yet.</p>}
        {data?.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900">
                {l.title} {l.name} {!l.active && <span className="ml-2 text-xs text-red-600">Login off</span>}
              </p>
              <p className="text-xs text-gray-500">
                {l.email} · {l._count?.offerings ?? 0} course assignment{l._count?.offerings === 1 ? "" : "s"}
              </p>
            </div>
            <GhostButton onClick={() => setEditing(l)}>Edit</GhostButton>
            <DangerButton
              onClick={async () => {
                if (!confirmDelete(l.name)) return;
                try {
                  await remove(l.id).unwrap();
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
