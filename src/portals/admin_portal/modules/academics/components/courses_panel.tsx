import { useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import { useDeleteCourseMutation, useGetCoursesQuery, useSaveCourseMutation } from "../api/academics.api";
import type { Course } from "../academics.types";
import { confirmDelete } from "./confirm";
import { Card, DangerButton, FormField, GhostButton, inputCls, Loading, PrimaryButton } from "./ui";

function CourseForm({ course, all, onDone }: { course?: Course; all: Course[]; onDone: () => void }) {
  const [save, { isLoading }] = useSaveCourseMutation();
  const [code, setCode] = useState(course?.code ?? "");
  const [title, setTitle] = useState(course?.title ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const [creditUnits, setCreditUnits] = useState(course?.creditUnits ?? 2);
  const [prereqs, setPrereqs] = useState<string[]>(course?.prerequisites.map((p) => p.id) ?? []);

  const submit = async () => {
    try {
      await save({ id: course?.id, code, title, description, creditUnits, prerequisiteIds: prereqs }).unwrap();
      toast.success("Course saved");
      onDone();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <FormField label="Course code">
          <input className={inputCls} value={code} onChange={(e) => setCode(e.target.value)} placeholder="THE 101" />
        </FormField>
        <div className="md:col-span-2">
          <FormField label="Title">
            <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
          </FormField>
        </div>
      </div>
      <FormField label="Credit units">
        <input className={inputCls + " max-w-32"} type="number" min={0} max={20} value={creditUnits} onChange={(e) => setCreditUnits(Number(e.target.value))} />
      </FormField>
      <FormField label="Description">
        <textarea className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </FormField>
      <FormField label="Prerequisites" hint="Students must pass these before taking this course.">
        <select
          multiple
          className={inputCls + " h-32"}
          value={prereqs}
          onChange={(e) => setPrereqs([...e.target.selectedOptions].map((o) => o.value))}
        >
          {all
            .filter((c) => c.id !== course?.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} - {c.title}
              </option>
            ))}
        </select>
      </FormField>
      <div className="flex gap-2">
        <PrimaryButton onClick={submit} disabled={isLoading}>
          Save course
        </PrimaryButton>
        <GhostButton onClick={onDone}>Cancel</GhostButton>
      </div>
    </div>
  );
}

export default function CoursesPanel() {
  const { data, isLoading } = useGetCoursesQuery();
  const [remove] = useDeleteCourseMutation();
  const [editing, setEditing] = useState<Course | "new" | null>(null);
  const [search, setSearch] = useState("");

  if (isLoading) return <Loading />;
  const courses = data ?? [];
  const shown = courses.filter((c) => `${c.code} ${c.title}`.toLowerCase().includes(search.toLowerCase()));

  if (editing) {
    return (
      <Card title={editing === "new" ? "New course" : `Edit ${editing.code}`}>
        <CourseForm key={editing === "new" ? "new" : editing.id} course={editing === "new" ? undefined : editing} all={courses} onDone={() => setEditing(null)} />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        The course catalogue. Add each course once; then place it in the programmes that teach it.
      </p>
      <div className="flex flex-wrap gap-3">
        <PrimaryButton onClick={() => setEditing("new")}>New course</PrimaryButton>
        <input className={inputCls + " max-w-xs"} placeholder="Search courses" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {shown.length === 0 && <p className="p-5 text-sm text-gray-500">No courses yet.</p>}
        {shown.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-gray-900">
                {c.code} <span className="font-normal text-gray-700">{c.title}</span>
              </p>
              <p className="text-xs text-gray-500">
                {c.creditUnits} credit unit{c.creditUnits === 1 ? "" : "s"}
                {c.prerequisites.length > 0 && ` · needs ${c.prerequisites.map((p) => p.code).join(", ")}`}
              </p>
            </div>
            <GhostButton onClick={() => setEditing(c)}>Edit</GhostButton>
            <DangerButton
              onClick={async () => {
                if (!confirmDelete(c.code)) return;
                try {
                  await remove(c.id).unwrap();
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
