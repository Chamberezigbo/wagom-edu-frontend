import { useGetPageQuery } from "../../../../cms/api/cms.api";
import type {
  CalendarHeaderContent,
  CalendarSemestersContent,
  CalendarSpecialContent,
} from "../../../../cms/types";

type Entry = CalendarSemestersContent["items"][number];

/** Groups the flat list of dates by semester, then by group, keeping the admin's order. */
function groupEntries(entries: Entry[]) {
  const semesters: { name: string; groups: { name: string; rows: Entry[] }[] }[] = [];
  for (const entry of entries) {
    let semester = semesters.find((s) => s.name === entry.semester);
    if (!semester) {
      semester = { name: entry.semester, groups: [] };
      semesters.push(semester);
    }
    let group = semester.groups.find((g) => g.name === entry.group);
    if (!group) {
      group = { name: entry.group, rows: [] };
      semester.groups.push(group);
    }
    group.rows.push(entry);
  }
  return semesters;
}

const AcademicCalendar = () => {
  const { data, isLoading, isError } = useGetPageQuery("calendar");

  if (isLoading) {
    return <div className="min-h-screen py-32 text-center text-gray-400 animate-pulse">Loading...</div>;
  }
  if (isError || !data) {
    return <div className="min-h-screen py-32 text-center text-gray-600">This page could not be loaded.</div>;
  }

  const get = <T,>(key: string) => data.sections.find((s) => s.key === key)?.content as T | undefined;
  const header = get<CalendarHeaderContent>("school.calendar.header");
  const semesters = get<CalendarSemestersContent>("school.calendar.semesters");
  const special = get<CalendarSpecialContent>("school.calendar.special");

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {header && (
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{header.heading}</h1>
            <p className="text-gray-600 font-inter text-lg">{header.text}</p>
          </div>
        )}

        {semesters &&
          groupEntries(semesters.items).map((semester) => (
            <div key={semester.name} className="bg-white rounded-lg shadow-md p-8 mb-6 font-inter">
              <h2 className="text-2xl font-bold mb-6 text-[#1a5194]">{semester.name}</h2>
              {semester.groups.map((group, gi) => (
                <div key={group.name} className={gi === semester.groups.length - 1 ? "" : "mb-6"}>
                  <h3 className="text-base font-bold text-gray-600 mb-4">{group.name}</h3>
                  {group.rows.map((item, index) => (
                    <div key={index} className="flex mb-3">
                      <span className="text-sm text-gray-600 w-36 shrink-0">{item.date}</span>
                      <span className="text-sm text-gray-800">{item.event}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}

        {special && (
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 font-inter">
            <h2 className="text-2xl font-bold text-[#B88A2F]">{special.heading}</h2>
            {special.subtitle && <p className="text-sm text-gray-500 mt-1">{special.subtitle}</p>}
            <div className="mt-6 space-y-4">
              {special.items.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 pb-3 border-b border-gray-200 last:border-b-0"
                >
                  <span className="text-[#0A2240] text-sm font-medium w-40">{item.date}</span>
                  <span className="text-gray-700 text-sm">{item.event}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademicCalendar;
