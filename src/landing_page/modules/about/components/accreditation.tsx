import { CmsIcon } from "../../../../cms/icons";
import type { AccreditationContent } from "../../../../cms/types";

export default function AccreditationCards({ content }: { content: AccreditationContent }) {
  const items = content.items ?? [];
  return (
    <div className="py-16 bg-[#f7f7fb]">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold mb-2">{content.heading}</h2>
        <p className="text-gray-600 text-lg font-inter max-w-3xl mx-auto">{content.text}</p>
      </div>
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-6">
        {items.map((item, i) => (
          <div
            key={i}
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition"
          >
            <div className="flex mb-3">
              <span className="rounded-md p-3 bg-[#E6E9EE] text-[#0B2545]">
                <CmsIcon name={item.icon} className="w-8 h-8" />
              </span>
            </div>
            <h3 className="font-semibold text-lg">{item.title}</h3>
            <p className="text-gray-500 text-sm mt-1">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
