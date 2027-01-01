import { useMemo, useState } from "react";
import ProgrammesOffered from "../components/programmes_offered";
import AcademicDepartment from "../components/academic_department";
import AcademicSearch from "../components/academic_search";
import { useGetPageQuery } from "../../../../cms/api/cms.api";
import { normalizeLevel } from "../../../../cms/section_utils";
import type {
  AcademicDepartmentsContent,
  AcademicSearchContent,
  BrochureContent,
  HighlightsContent,
  QuickLinksContent,
} from "../../../../cms/types";

const LEVEL_ORDER = ["Undergraduate", "Masters", "Certificate"];

const AcademicView = () => {
  const { data, isLoading, isError } = useGetPageQuery("academic");
  // "" means "all"; this keeps the filters working when the admin renames the "All ..." labels.
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedDept, setSelectedDept] = useState("");

  const sections = data?.sections;
  const get = <T,>(key: string) => sections?.find((s) => s.key === key)?.content as T | undefined;
  const search = get<AcademicSearchContent>("school.academic.search");
  const departments = get<AcademicDepartmentsContent>("school.academic.departments");
  const quickLinks = get<QuickLinksContent>("school.academic.quick_links");
  const brochure = get<BrochureContent>("school.academic.brochure");
  const highlights = get<HighlightsContent>("school.academic.highlights");

  const levels = useMemo(() => {
    const found = new Set<string>();
    departments?.items.forEach((d) => d.courses.forEach((c) => c.level && found.add(normalizeLevel(c.level))));
    highlights?.items.forEach((h) => h.level && found.add(normalizeLevel(h.level)));
    return [...found].sort((a, b) => {
      const ia = LEVEL_ORDER.indexOf(a);
      const ib = LEVEL_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [departments, highlights]);

  if (isLoading) {
    return <div className="container mx-auto px-6 py-32 animate-pulse text-center text-gray-400">Loading...</div>;
  }
  if (isError || !sections) {
    return (
      <div className="container mx-auto px-6 py-32 text-center text-gray-600">
        This page could not be loaded. Please check your connection and try again.
      </div>
    );
  }

  return (
    <section>
      <ProgrammesOffered />
      {search && (
        <AcademicSearch
          content={search}
          levels={levels}
          departments={departments?.items.map((d) => d.title) ?? []}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedLevel={selectedLevel}
          setSelectedLevel={setSelectedLevel}
          selectedDept={selectedDept}
          setSelectedDept={setSelectedDept}
        />
      )}
      <AcademicDepartment
        departments={departments}
        quickLinks={quickLinks}
        brochure={brochure}
        highlights={highlights}
        searchQuery={searchQuery}
        selectedLevel={selectedLevel}
        selectedDept={selectedDept}
      />
    </section>
  );
};

export default AcademicView;
