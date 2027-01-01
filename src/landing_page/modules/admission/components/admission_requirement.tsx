import { CmsIcon } from "../../../../cms/icons";
import { lines } from "../../../../cms/section_utils";
import type { AdmissionRequirementsContent } from "../../../../cms/types";

export const AdmissionRequirement = ({ content }: { content: AdmissionRequirementsContent }) => {
  return (
    <section className="py-20 px-4 bg-[#F6F7F9]">
      <div className="text-center mb-14 ">
        <h2 className="text-4xl font-bold text-[#0B2545] mb-3">{content.heading}</h2>
        <p className="text-gray-600 max-w-xl mx-auto text-lg font-inter">{content.text}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 container mx-auto font-inter">
        {content.items.map((level, index) => (
          <div key={index} className="bg-[#F6F7F9] rounded-2xl border border-[#E6E9EE] shadow-sm p-8">
            <div className="w-20 h-20 flex items-center justify-center rounded-full bg-[#0A2240] mb-4">
              <CmsIcon name={level.icon} className="w-10 h-10 text-[#D4A34A]" />
            </div>
            <h3 className="font-semibold text-lg text-[#0B2545] mb-4">{level.title}</h3>
            <ul className="text-gray-700 text-sm space-y-2 list-disc pl-5">
              {lines(level.points).map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AdmissionRequirement;
