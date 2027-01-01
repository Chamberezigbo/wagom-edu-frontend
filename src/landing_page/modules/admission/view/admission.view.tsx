import AdmissionApplication from "../components/admission_application/admission_application";
import AdmissionHero from "../components/admission_hero";
import AdmissionProcess from "../components/admission_process";
import AdmissionRequirement from "../components/admission_requirement";
import ProgramsSection from "../components/program";
import { PageSections, type SectionRegistry } from "../../../../cms/page_sections";

// The application form itself is not editable text, so it ignores its content.
const registry: SectionRegistry = {
  "school.admission.hero": AdmissionHero,
  "school.admission.process": AdmissionProcess,
  "school.admission.requirements": AdmissionRequirement,
  "school.admission.programs": ProgramsSection,
  "school.admission.application": () => <AdmissionApplication />,
};

const AdmissionView = () => {
  return (
    <section>
      <PageSections page="admission" registry={registry} />
    </section>
  );
};

export default AdmissionView;
