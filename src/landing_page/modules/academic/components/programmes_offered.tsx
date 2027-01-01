import { useEffect, useState } from "react";

interface PublicProgramme {
  code: string;
  name: string;
  award: string;
  durationMonths: number;
  description: string | null;
  levels: { name: string }[];
}

const duration = (months: number) => (months < 12 ? `${months} months` : months % 12 === 0 ? `${months / 12} year${months === 12 ? "" : "s"}` : `${months} months`);

/** The programmes the seminary actually runs, straight from the school's records. */
export default function ProgrammesOffered() {
  const [list, setList] = useState<PublicProgramme[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${import.meta.env.VITE_API_BASE_URL}/academics/programmes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((b) => !cancelled && b?.data && setList(b.data))
      .catch(() => undefined); // the rest of the page works without this block
    return () => {
      cancelled = true;
    };
  }, []);

  if (list.length === 0) return null;

  return (
    <section className="bg-white py-14 px-6">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-[#0B2545] mb-2 text-center">Programmes we offer</h2>
        <p className="text-gray-600 text-center mb-8">From short courses to postgraduate degrees.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <article key={p.code} className="rounded-xl border border-gray-200 p-5 hover:shadow-md transition">
              <p className="text-xs font-semibold tracking-wide text-[#B8862F] mb-1">
                {p.award} · {duration(p.durationMonths)}
              </p>
              <h3 className="font-semibold text-gray-900 mb-1">
                {p.name} <span className="text-gray-500 font-normal">({p.code})</span>
              </h3>
              {p.description && <p className="text-sm text-gray-600 line-clamp-3">{p.description}</p>}
              {p.levels.length > 1 && <p className="text-xs text-gray-500 mt-2">{p.levels.length} levels</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
