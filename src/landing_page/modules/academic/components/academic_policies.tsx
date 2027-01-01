import { Download, HelpCircle } from "lucide-react";
import { useGetPageQuery } from "../../../../cms/api/cms.api";
import { CmsIcon } from "../../../../cms/icons";
import { lines } from "../../../../cms/section_utils";
import type {
  PoliciesActionsContent,
  PoliciesHeaderContent,
  PoliciesItemsContent,
} from "../../../../cms/types";

const buttonBase =
  "flex items-center gap-2 text-white cursor-pointer px-6 py-3 rounded-lg font-semibold transition-colors shadow";

const AcademicPolicies = () => {
  const { data, isLoading, isError } = useGetPageQuery("policies");

  if (isLoading) {
    return <div className="min-h-screen py-32 text-center text-gray-400 animate-pulse">Loading...</div>;
  }
  if (isError || !data) {
    return <div className="min-h-screen py-32 text-center text-gray-600">This page could not be loaded.</div>;
  }

  const get = <T,>(key: string) => data.sections.find((s) => s.key === key)?.content as T | undefined;
  const header = get<PoliciesHeaderContent>("school.policies.header");
  const policies = get<PoliciesItemsContent>("school.policies.items");
  const actions = get<PoliciesActionsContent>("school.policies.actions");

  return (
    <div className="min-h-screen bg-gray-50 font-inter">
      {header && (
        <div className="bg-[#0B2545] text-white py-6 px-6">
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">{header.heading}</h1>
            <p className="text-blue-100 text-lg">{header.text}</p>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-12">
        {policies && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {policies.items.map((policy, index) => (
              <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="bg-blue-100 p-3 rounded-lg shrink-0 text-[#0B2545]">
                    <CmsIcon name={policy.icon} className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 leading-tight">{policy.title}</h3>
                </div>
                <ul className="space-y-2 list-disc pl-5">
                  {lines(policy.points).map((item, idx) => (
                    <li key={idx} className="text-gray-700 text-sm">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {actions && (actions.downloadLink || actions.helpLink) && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            {actions.downloadLink && (
              <a
                href={actions.downloadLink}
                target="_blank"
                rel="noreferrer"
                className={`${buttonBase} bg-[#D4A34A] hover:bg-[#C09340]`}
              >
                <Download className="w-5 h-5" />
                {actions.downloadLabel}
              </a>
            )}
            {actions.helpLink && (
              <a href={actions.helpLink} className={`${buttonBase} bg-[#0B2545] hover:bg-[#0A2240]`}>
                <HelpCircle className="w-5 h-5" />
                {actions.helpLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AcademicPolicies;
