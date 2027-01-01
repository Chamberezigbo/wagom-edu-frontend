import { CmsIcon } from "../../../../cms/icons";
import { lines } from "../../../../cms/section_utils";
import type { AdmissionProgramsContent } from "../../../../cms/types";

/** Badge colours cycle through blue, purple and green, as the page always did. */
const BADGE_COLORS = [
  "text-[#1C82FF] border-[#2785F9] bg-[#2785F91F]",
  "text-[#7D167E] border-[#730B88] bg-[#E549FD1F]",
  "text-[#1C9029] border-[#1C9029] bg-[#1C90290A]",
];

const ProgramsSection = ({ content }: { content: AdmissionProgramsContent }) => {
  return (
    <section className="bg-white py-20 px-6">
      <div className="container mx-auto">
        {content.deadlineText && (
          <div className="bg-[#FCAF2314] border-2 border-[#D4A34A] rounded-2xl p-6 mb-16 font-inter text-lg">
            <p className="text-center text-gray-700 leading-relaxed">
              <span className="font-bold text-gray-900">{content.deadlineLabel}</span> {content.deadlineText}
            </p>
          </div>
        )}

        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{content.heading}</h2>
          <p className="text-lg text-gray-600 font-inter">{content.text}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {content.items.map((program, index) => {
            const color = BADGE_COLORS[index % BADGE_COLORS.length];
            return (
              <div
                key={index}
                className="bg-[#F6F7F9] rounded-2xl p-8 border border-[#E6E9EE] hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="w-20 h-20 flex items-center justify-center rounded-full bg-[#0A2240]">
                    <CmsIcon name={program.icon} className="w-10 h-10 text-[#D4A34A]" />
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`px-3 py-1.5 rounded-md text-sm font-semibold border font-inter ${color}`}>
                      {program.duration}
                    </span>
                    <span className={`px-3 py-1.5 rounded-md text-xs font-medium font-inter border ${color}`}>
                      {program.mode}
                    </span>
                  </div>
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-6">{program.title}</h3>
                <ul className="space-y-3 list-disc pl-5 text-gray-700">
                  {lines(program.courses).map((course, idx) => (
                    <li key={idx}>{course}</li>
                  ))}
                </ul>

                <div className="mt-8">
                  <h4 className="text-lg font-bold text-gray-900 mb-2">{content.tuitionLabel}</h4>
                  <p className="text-[#F59E0B] font-semibold text-lg">{program.tuition}</p>
                </div>

                <div className="mt-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-2">{content.chargesLabel}</h4>
                  <ul className="space-y-2 list-disc pl-5 text-gray-600">
                    {lines(program.charges).map((charge, idx) => (
                      <li key={idx}>{charge}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProgramsSection;
