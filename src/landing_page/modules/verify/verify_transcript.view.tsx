import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";

interface Verified {
  issuedAt: string;
  student: { name: string; matricNo: string; programme: string; award: string; level: string };
  cgpa: number;
  unitsPassed: number;
  semesters: number;
}

export default function VerifyTranscriptView() {
  const { code = "" } = useParams();
  const [state, setState] = useState<{ status: "loading" } | { status: "ok"; data: Verified } | { status: "bad"; message: string }>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/academics/verify/${encodeURIComponent(code)}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (cancelled) return;
        setState(r.ok ? { status: "ok", data: body.data } : { status: "bad", message: body.message ?? "This transcript could not be verified." });
      })
      .catch(() => !cancelled && setState({ status: "bad", message: "The verification service could not be reached. Please try again." }));
    return () => {
      cancelled = true;
    };
  }, [code]);

  return (
    <div className="container mx-auto px-6 pt-32 pb-16 max-w-xl font-inter">
      <h1 className="text-2xl font-bold text-[#0B2545] mb-6 text-center">Transcript verification</h1>
      {state.status === "loading" && <p className="text-center text-gray-500 animate-pulse">Checking...</p>}
      {state.status === "bad" && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <XCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
          <p className="font-semibold text-red-800 mb-1">Not verified</p>
          <p className="text-sm text-red-700">{state.message}</p>
        </div>
      )}
      {state.status === "ok" && (
        <div className="bg-white border border-green-200 rounded-xl p-6 shadow-sm">
          <div className="text-center mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
            <p className="font-semibold text-green-800">This transcript is genuine</p>
            <p className="text-xs text-gray-500">Issued on {new Date(state.data.issuedAt).toLocaleDateString("en-GB", { dateStyle: "long" })}</p>
          </div>
          <dl className="grid grid-cols-[130px_1fr] gap-y-2 text-sm">
            <dt className="text-gray-500">Name</dt>
            <dd className="font-semibold">{state.data.student.name}</dd>
            <dt className="text-gray-500">Matric number</dt>
            <dd className="font-semibold">{state.data.student.matricNo}</dd>
            <dt className="text-gray-500">Programme</dt>
            <dd className="font-semibold">{state.data.student.programme}</dd>
            <dt className="text-gray-500">CGPA</dt>
            <dd className="font-semibold">{state.data.cgpa.toFixed(2)}</dd>
            <dt className="text-gray-500">Units passed</dt>
            <dd className="font-semibold">{state.data.unitsPassed}</dd>
          </dl>
          <p className="text-xs text-gray-500 mt-4">Compare these details with the printed transcript. If anything differs, the document has been altered.</p>
        </div>
      )}
    </div>
  );
}
