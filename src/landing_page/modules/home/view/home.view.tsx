import ExcellenceSection from "../components/excellence_section";
import FeatureCards from "../components/feature_cards";
import { FeaturedPrograms } from "../components/featured_programs/featured_programs";
import HeroCarousel from "../components/hero_carousel";
import NewsSection from "../components/news_section";
import { StudentTestimonies } from "../components/students_testimonal.tsx/students_testimonal";
import { UpcomingEvents } from "../components/upcoming_events/upcoming_events";
import { PageSections, type SectionRegistry } from "../../../../cms/page_sections";

const registry: SectionRegistry = {
  "school.home.hero": HeroCarousel,
  "school.home.features": FeatureCards,
  "school.home.stats": ExcellenceSection,
  "school.home.news_ticker": NewsSection,
  "school.home.programs": FeaturedPrograms,
  "school.home.testimonials": StudentTestimonies,
  "school.home.events": UpcomingEvents,
};

const HomeView = () => {
  return (
    <section>
      <PageSections page="home" registry={registry} />
    </section>
  );
};

export default HomeView;
