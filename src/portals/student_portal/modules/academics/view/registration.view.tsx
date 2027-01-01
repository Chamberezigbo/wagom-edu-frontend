import { toast } from "sonner";
import { apiErrorMessage } from "../../../../../cms/api/cms.api";
import {
  useDropMutation,
  useGetProfileQuery,
  useGetRegistrationQuery,
  useRegisterAllCoreMutation,
  useRegisterMutation,
} from "../api/student_academics.api";

export default function RegistrationView() {
  const { data: profile } = useGetProfileQuery();
  const { data, isLoading, isError } = useGetRegistrationQuery();
  const [register] = useRegisterMutation();
  const [registerCore, { isLoading: registeringCore }] = useRegisterAllCoreMutation();
  const [drop] = useDropMutation();

  const run = async (work: () => Promise<unknown>, ok: string) => {
    try {
      await work();
      toast.success(ok);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  if (isLoading) return <p className="p-6 text-sm text-gray-500 animate-pulse">Loading...</p>;
  if (isError || !data) return <p className="p-6 text-sm text-red-600">Course registration could not be loaded.</p>;

  if (!data.semester) {
    return <p className="p-6 text-gray-600">Registration is not open yet. Please check back when the new semester starts.</p>;
  }

  const pendingCore = data.courses.filter((c) => c.type !== "elective" && !c.registered && c.missing.length === 0).length;

  return (
    <div className="p-4 md:p-6 max-w-4xl font-inter">
      <h1 className="text-2xl font-bold text-gray-900">Course registration</h1>
      <p className="text-sm text-gray-600 mb-6">
        {data.semester.session.name} · {data.semester.name}
        {profile && ` · ${profile.programme.code} · ${profile.level.name}`}
      </p>

      {data.courses.length === 0 ? (
        <p className="text-gray-600">No courses have been opened for your programme and level this semester yet.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <p className="text-sm text-gray-700">
              Units registered: <span className="font-semibold">{data.totalUnits}</span>
            </p>
            {pendingCore > 0 && (
              <button
                type="button"
                disabled={registeringCore}
                onClick={() => run(() => registerCore().unwrap(), "Core courses registered")}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#D4A34A] hover:bg-[#C09340] disabled:opacity-50 cursor-pointer"
              >
                Register all core courses
              </button>
            )}
          </div>
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {data.courses.map((c) => (
              <div key={c.offeringId} className="flex flex-wrap items-center gap-3 p-4">
                <div className="flex-1 min-w-48">
                  <p className="font-semibold text-gray-900">
                    {c.course.code} <span className="font-normal">{c.course.title}</span>
                  </p>
                  <p className="text-xs text-gray-500">
                    {c.course.creditUnits} units · {c.type === "core" ? "Core" : c.type === "carryover" ? "Carryover (repeat)" : "Elective"}
                    {c.lecturer && ` · ${c.lecturer.title ?? ""} ${c.lecturer.name}`}
                  </p>
                  {c.missing.length > 0 && !c.registered && <p className="text-xs text-red-600">Needs {c.missing.join(", ")} first</p>}
                </div>
                {c.registered ? (
                  <>
                    <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full">Registered</span>
                    {c.type === "elective" && (
                      <button
                        type="button"
                        onClick={() => run(() => drop(c.offeringId).unwrap(), "Course dropped")}
                        className="px-3 py-2 rounded-lg text-sm text-red-700 border border-red-200 hover:bg-red-50 cursor-pointer"
                      >
                        Drop
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={c.missing.length > 0}
                    onClick={() => run(() => register(c.offeringId).unwrap(), "Registered")}
                    className="px-4 py-2 rounded-lg text-sm font-semibold text-[#0B2545] border border-[#D4A34A] hover:bg-amber-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Register
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
