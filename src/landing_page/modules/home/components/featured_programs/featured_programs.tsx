import { useNavigate } from "react-router-dom";
import { ProgramCard } from "./program_cards";
import type { ProgramsContent } from "../../../../../cms/types";
import { getMediaUrl } from "../../../../../utils/media";
export const FeaturedPrograms = ({ content }: { content: ProgramsContent }) => {
  const navigate = useNavigate();
  const open = (link: string) => {
    if (!link) return;
    if (/^https?:\/\//i.test(link)) window.open(link, "_blank", "noopener,noreferrer");
    else navigate(link);
  };
  const data = content.items ?? [];
  if (data.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-gray-50">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            {content.heading}
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {content.text}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-12">
          {data.map((item, index) => (
            <ProgramCard
              key={index}
              title={item.title}
              desc={item.description}
              duration={item.duration}
              durationTwo={item.durationTwo}
              mode={item.mode}
              image={getMediaUrl(item.image)}
              onLearnMore={item.link ? () => open(item.link) : undefined}
            />
          ))}
        </div>

        <div className="text-center">
          {content.buttonLabel && content.buttonLink && (
            <button
              onClick={() => open(content.buttonLink)}
              className="px-8 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-medium transition-colors cursor-pointer hover:border-[#D4A34A]"
            >
              {content.buttonLabel}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeaturedPrograms;
