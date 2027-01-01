/**
 * Content shapes of the school website sections. They mirror the field
 * definitions in the backend (waggom-backend/src/cms/schoolSchemas.ts).
 */

export type CmsPage = "layout" | "home" | "about" | "academic" | "admission" | "more" | "news";

export interface PublicSection<T = unknown> {
  key: string;
  order: number;
  anchor: string | null;
  content: T;
}

export interface PageData {
  page: CmsPage;
  sections: PublicSection[];
}

export interface NavState {
  key: string;
  page: string;
  anchor: string;
  enabled: boolean;
}

export interface HeaderContent {
  logo: string;
  logoAlt: string;
  showApply: boolean;
  applyLabel: string;
  applyLink: string;
  showStudentLogin: boolean;
  studentLoginLabel: string;
  studentLoginUrl: string;
}
export interface FooterContent {
  logo: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  links: { column: string; label: string; url: string }[];
  copyright: string;
  legalLinks: { label: string; url: string }[];
}
export interface SeoContent {
  title: string;
  description: string;
  image: string;
}
export interface LayoutData {
  header?: HeaderContent;
  footer?: FooterContent;
  seo?: SeoContent;
  nav: NavState[];
  pages: Record<string, boolean>;
}

export interface Heading {
  heading: string;
  text: string;
}

// ---------- Home ----------
export interface HeroContent {
  primaryLabel: string;
  primaryLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  slides: { image: string; title1: string; title2: string; title3: string; subtitle: string; description: string }[];
}
export interface FeaturesContent {
  items: { icon: string; title: string; description: string; link: string }[];
}
export interface StatsContent extends Heading {
  items: { icon: string; value: number; suffix: string; title: string; subtitle: string }[];
}
export interface NewsTickerContent {
  label: string;
  seeAllLabel: string;
}
export interface ProgramsContent extends Heading {
  buttonLabel: string;
  buttonLink: string;
  items: {
    title: string;
    description: string;
    duration: string;
    durationTwo: string;
    mode: string;
    image: string;
    link: string;
  }[];
}
export interface TestimonialsContent extends Heading {
  items: { text: string; name: string; degree: string; image: string }[];
}
export interface EventsContent extends Heading {
  buttonLabel: string;
}

// ---------- About ----------
export interface AboutHeroContent extends Heading {
  buttonLabel: string;
  buttonLink: string;
  image1: string;
  image2: string;
  image3: string;
}
export interface JourneyContent extends Heading {
  items: { year: string; title: string; description: string }[];
}
export interface DrivesContent extends Heading {
  missionTitle: string;
  mission: { text: string }[];
  visionTitle: string;
  vision: string;
  philosophyTitle: string;
  philosophy: { text: string }[];
}
export interface AccreditationContent extends Heading {
  items: { icon: string; title: string; description: string }[];
}
export interface SchoolLeadershipContent extends Heading {
  items: { name: string; role: string; bio: string; image: string }[];
}
export interface DownloadContent extends Heading {
  buttonLabel: string;
  fileUrl: string;
  note: string;
}

// ---------- News ----------
export interface NewsPost {
  id: string;
  title: string;
  summary: string | null;
  category: string | null;
  body: string;
  imageUrl: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

// ---------- Admin ----------
export type ScalarFieldType =
  | "text"
  | "textarea"
  | "image"
  | "url"
  | "icon"
  | "email"
  | "phone"
  | "number"
  | "boolean";

export interface ScalarField {
  name: string;
  label: string;
  type: ScalarFieldType;
  required?: boolean;
  help?: string;
}

export interface ListField {
  name: string;
  label: string;
  type: "list";
  itemLabel: string;
  fields: ScalarField[];
  max?: number;
  help?: string;
}

export type Field = ScalarField | ListField;

export interface SectionDef {
  key: string;
  page: CmsPage;
  label: string;
  anchor?: string;
  fixed?: boolean;
  fields: Field[];
}

export interface AdminSection {
  id: string;
  site: string;
  page: CmsPage;
  key: string;
  label: string;
  enabled: boolean;
  order: number;
  content: Record<string, unknown>;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  size: number;
  alt: string | null;
  createdAt: string;
}