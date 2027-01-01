import { useState } from "react";
import { ChevronDown, Download, ExternalLink } from "lucide-react";
import { Link } from "react-router";
import OpenCoursesModal from "../modal/open_courses.modal";
import { CmsIcon } from "../../../../cms/icons";
import { lines, normalizeLevel } from "../../../../cms/section_utils";
import type {
  AcademicDepartmentsContent,
  BrochureContent,
  DepartmentItem,
  HighlightsContent,
  QuickLinksContent,
} from "../../../../cms/types";

interface AcademicDepartmentProps {
  departments?: AcademicDepartmentsContent;
  quickLinks?: QuickLinksContent;
  brochure?: BrochureContent;
  highlights?: HighlightsContent;
  searchQuery: string;
  selectedLevel: string;
  selectedDept: string;
}

const AcademicDepartment = ({
  departments,
  quickLinks,
  brochure,
  highlights,
  searchQuery,
  selectedLevel,
  selectedDept,
}: AcademicDepartmentProps) => {
  const [openDept, setOpenDept] = useState<DepartmentItem | null>(null);
  const query = searchQuery.toLowerCase();

  const filteredDepartments = (departments?.items ?? []).filter((dept) => {
    const matchesDept = !selectedDept || dept.title === selectedDept;
    // A department matches a level when it offers a course at that level.
    const matchesLevel =
      !selectedLevel || dept.courses.some((c) => normalizeLevel(c.level) === selectedLevel);
    const matchesSearch =
      dept.title.toLowerCase().includes(query) ||
      dept.description.toLowerCase().includes(query) ||
      lines(dept.tags).some((tag) => tag.toLowerCase().includes(query));
    return matchesDept && matchesLevel && matchesSearch;
  });

  const filteredPrograms = (highlights?.items ?? []).filter((program) => {
    const matchesLevel = !selectedLevel || normalizeLevel(program.level) === selectedLevel;
    const matchesSearch =
      program.title.toLowerCase().includes(query) || program.description.toLowerCase().includes(query);
    return matchesLevel && matchesSearch;
  });

  return (
    <section className="bg-[#F6F7F9] py-16 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-8">
          {/* Left Column - Departments */}
          <div className="lg:col-span-2">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-5">
              <h2 className="text-3xl font-bold text-gray-900">{departments?.heading}</h2>
              <span className="text-gray-600 font-medium font-inter">
                {filteredDepartments.length} {departments?.countLabel}
              </span>
            </div>

            {/* Department Cards */}
            {filteredDepartments.length > 0 ? (
              filteredDepartments.map((dept, deptIndex) => (
                <div key={deptIndex}>
                  <div className="bg-[#0B2545] p-7 text-white">
                    <div className="flex items-start gap-4 mb-2 lg:mb-4">
                      <div
                        className={`bg-[#D4A34A] w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0`}
                      >
                        <CmsIcon name={dept.icon} className="w-7 h-7 text-white" />
                      </div>

                      <div className="flex-1">
                        <h3 className="text-2xl font-bold">{dept.title}</h3>
                        <p className="text-blue-100 text-sm leading-relaxed font-inter hidden lg:block">
                          {dept.description}
                        </p>
                      </div>
                    </div>
                    <p className="text-blue-100 text-sm leading-relaxed font-inter lg:hidden mb-2">
                      {dept.description}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 font-inter mb-4">
                      {lines(dept.tags).map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-4 py-1.5 bg-[#203c5f] border border-[#FFFFFF] rounded-full text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Button */}
                    <button
                      onClick={() => {
                        setOpenDept(dept);
                      }}
                      className="flex items-center gap-2 bg-[#D4A34A] text-white px-4 py-2.5 rounded-lg font-semibold transition-all cursor-pointer font-inter"
                    >
                      <span>{departments?.viewCoursesLabel}</span>
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="rounded-b-2xl bg-white border-2 border-gray-100 py-5 mb-6 shadow-md" />
                </div>
              ))
            ) : (
              <div className="bg-white p-12 rounded-2xl text-center shadow-md">
                <p className="text-gray-500 text-lg">
                  {departments?.emptyText}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Links */}
            {quickLinks && (
              <div className="bg-white rounded-3xl p-6 border border-gray-200">
                <h3 className="text-xl font-medium text-gray-900 mb-6 font-inter">{quickLinks.heading}</h3>
                <div className="space-y-4">
                  {quickLinks.items.map((link, idx) => {
                    const row = (
                      <>
                        <div className="w-10 h-10 bg-[#D4A34A] rounded-lg flex items-center justify-center shrink-0">
                          <CmsIcon name={link.icon} className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0 font-inter">
                          <h4 className="font-semibold text-gray-900 text-sm mb-1">{link.title}</h4>
                          <p className="text-xs text-gray-600">{link.subtitle}</p>
                        </div>
                        <ExternalLink className="w-6 h-6 text-gray-400 shrink-0" />
                      </>
                    );
                    const cls =
                      "flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer group";
                    if (!link.link) return <div key={idx} className={cls}>{row}</div>;
                    return /^https?:/.test(link.link) ? (
                      <a key={idx} href={link.link} target="_blank" rel="noreferrer" className={cls}>{row}</a>
                    ) : (
                      <Link key={idx} to={link.link} target="_blank" className={cls}>{row}</Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Request Brochure */}
            {brochure && (
              <div className="bg-[#D4A34A1C] rounded-3xl p-6 border border-[#D4A34A]">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-[#0B2545] rounded-full flex items-center justify-center">
                    <Download className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-xl text-[#0B25459E] text-center mb-3 font-inter">{brochure.heading}</h3>
                <p className="text-lg text-[#0B25459E] text-center mb-6 leading-relaxed font-inter">{brochure.text}</p>
                {brochure.buttonLink ? (
                  <a
                    href={brochure.buttonLink}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full flex items-center justify-center gap-2 bg-[#D4A34A] text-white px-6 font-inter py-3 shadow rounded-xl font-semibold transition-all"
                  >
                    <Download className="w-5 h-5" />
                    {brochure.buttonLabel}
                  </a>
                ) : (
                  <Link
                    to="/more#contact-us"
                    className="w-full flex items-center justify-center gap-2 bg-[#D4A34A] text-white px-6 font-inter py-3 shadow rounded-xl font-semibold transition-all"
                  >
                    <Download className="w-5 h-5" />
                    {brochure.buttonLabel}
                  </Link>
                )}
                {brochure.note && (
                  <p className="text-lg text-gray-500 text-center mt-4 font-inter">{brochure.note}</p>
                )}
              </div>
            )}

            {/* Program Highlights */}
            {highlights && (
              <div className="bg-[#0B2545] rounded-2xl p-6 text-white font-inter">
                <h3 className="text-xl font-medium mb-6">{highlights.heading}</h3>
                <div className="space-y-6">
                  {filteredPrograms.length > 0 ? (
                    filteredPrograms.map((program, idx) => (
                      <div key={idx} className="pb-6 border-b border-white last:border-0 last:pb-0">
                        <h4 className="font-medium mb-2 text-[#D4A34A]">{program.title}</h4>
                        <p className="text-sm text-blue-100 mb-2">
                          {program.duration} • {program.type}
                        </p>
                        <p className="text-xs text-blue-200 leading-relaxed">{program.description}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-blue-200">{highlights.emptyText}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Courses Modal */}
      {openDept && (
        <OpenCoursesModal
          courses={openDept.courses}
          title={departments?.coursesTitle ?? ""}
          onClose={() => setOpenDept(null)}
        />
      )}
    </section>
  );
};


export default AcademicDepartment;
