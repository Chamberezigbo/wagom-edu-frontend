import { Eye, Heart } from "lucide-react";
import { EclippseIcon } from "../../../../assets/icons/svg_icons";
import type { DrivesContent } from "../../../../cms/types";

const WhatDrivesUs = ({ content }: { content: DrivesContent }) => {
  const mission = content.mission ?? [];
  const philosophy = content.philosophy ?? [];
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto flex flex-col gap-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-2">{content.heading}</h2>
          <p className="text-gray-600 text-lg max-w-3xl mx-auto font-inter">{content.text}</p>
        </div>

        {/* Mission */}
        {(content.missionTitle || mission.length > 0) && (
          <div className="bg-white shadow-sm rounded-xl p-8 border border-gray-100 w-full md:max-w-5xl max-w-7xl h-full">
            <div className="flex flex-col items-start gap-4 mb-2">
              <div className="w-10 h-10 rounded bg-[#D4A34A] flex items-center justify-center">
                <p>
                  <EclippseIcon />
                </p>
              </div>
              <h3 className="text-xl font-semibold">{content.missionTitle}</h3>
            </div>
            <ul className="text-sm text-gray-700 space-y-1 mt-2 list-disc pl-5">
              {mission.map((item, i) => (
                <li key={i}>{item.text}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Vision */}
        {(content.visionTitle || content.vision) && (
          <div className="bg-white shadow-sm rounded-xl p-8 border border-gray-100 max-w-3xl ml-auto h-full">
            <div className="flex flex-col items-start gap-4 mb-2">
              <div className="w-10 h-10 rounded bg-[#D4A34A] flex items-center justify-center">
                <p>
                  <Eye color="white" />
                </p>
              </div>
              <h3 className="text-xl font-semibold">{content.visionTitle}</h3>
            </div>
            <p className="text-sm text-gray-700 mt-2 leading-relaxed">{content.vision}</p>
          </div>
        )}

        {/* Core Philosophy & Objective */}
        {(content.philosophyTitle || philosophy.length > 0) && (
          <div className="bg-white shadow-sm rounded-xl p-8 border border-gray-100 w-full md:max-w-5xl max-w-7xl h-full">
            <div className="flex flex-col items-start gap-4 mb-2">
              <div className="w-10 h-10 rounded bg-[#D4A34A] flex items-center justify-center">
                <p>
                  <Heart color="white" />
                </p>
              </div>
              <h3 className="text-xl font-semibold">{content.philosophyTitle}</h3>
            </div>
            <ul className="text-sm text-gray-700 space-y-1 mt-2 list-disc pl-5">
              {philosophy.map((item, i) => (
                <li key={i}>{item.text}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

export default WhatDrivesUs;
