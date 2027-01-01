import SupportMinistry from "../components/support_ministry";
import CommunityTestimonies from "../components/community_testimonies";
import MediaGallery from "../components/media_gallary";
import GetInTouch from "../components/get_in_touch";
import { PageSections, type SectionRegistry } from "../../../../cms/page_sections";

const registry: SectionRegistry = {
  "school.more.support": SupportMinistry,
  "school.more.testimonies": CommunityTestimonies,
  "school.more.gallery": MediaGallery,
  "school.more.contact": GetInTouch,
};

const MoreView = () => {
  return (
    <section className="pt-10 md:pt-18">
      <PageSections page="more" registry={registry} />
    </section>
  );
};

export default MoreView;
