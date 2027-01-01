import AboutHero from "../components/about_hero";
import AboutUs from "../components/about_us";
import AccreditationCards from "../components/accreditation";
import Download from "../components/downlaod";
import LeadershipTeam from "../components/leadership_team/leadership_team";
import WhatDrivesUs from "../components/what_drives_us";
import { PageSections, type SectionRegistry } from "../../../../cms/page_sections";

const registry: SectionRegistry = {
  "school.about.hero": AboutHero,
  "school.about.journey": AboutUs,
  "school.about.drives": WhatDrivesUs,
  "school.about.accreditation": AccreditationCards,
  "school.about.leadership": LeadershipTeam,
  "school.about.download": Download,
};

const AboutView = () => {
  return (
    <section>
      <PageSections page="about" registry={registry} />
    </section>
  );
};

export default AboutView;
