import { CmsIcon } from "../../../../cms/icons";
import type { AdmissionProcessContent } from "../../../../cms/types";

export const AdmissionProcess = ({ content }: { content: AdmissionProcessContent }) => {
  return (
    <section className="py-20 px-4">
      <div className="text-center mb-14">
        <h2 className="text-4xl font-bold text-[#0B2545] mb-3">{content.heading}</h2>
        <p className="text-gray-600 max-w-xl mx-auto text-lg font-inter">{content.text}</p>
      </div>

      <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-6 container mx-auto">
        {content.items.map((step, index) => (
          <div
            key={index}
            className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 relative"
          >
            <div className="absolute -top-6 -left-3 font-inter w-12 h-12 bg-[#0B2545] text-[#D4A34A] rounded-full flex items-center justify-center font-bold">
              {index + 1}
            </div>
            <div className="w-16 h-16 flex items-center justify-center rounded-md bg-[#D4A34A21] mx-auto mb-4">
              <CmsIcon name={step.icon} className="w-8 h-8 text-[#D4A34A]" />
            </div>
            <h3 className="font-semibold text-center text-[#0B2545] text-lg mb-2">{step.title}</h3>
            <p className="text-gray-500 text-sm text-center leading-relaxed">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default AdmissionProcess;
