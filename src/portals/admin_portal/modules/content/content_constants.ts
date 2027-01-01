import type { CmsPage, Field } from "../../../../cms/types";

/** Pages listed in the Website Content screen, with their public address. */
export const PAGES: { page: CmsPage; label: string; url: string }[] = [
  { page: "admission", label: "Admissions", url: "/" },
  { page: "academic", label: "Academics", url: "/academic" },
  { page: "calendar", label: "Academic calendar", url: "/academic-calendar" },
  { page: "policies", label: "Academic policies", url: "/academic-policies" },
  { page: "home", label: "Home", url: "/" },
  { page: "about", label: "About", url: "/about" },
  { page: "more", label: "More", url: "/more" },
  { page: "news", label: "News page", url: "/news-updates" },
  { page: "layout", label: "Header, footer & SEO", url: "/" },
];

/** Empty value for a new list item. */
export function emptyItem(fields: Field[]): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((f) => [f.name, f.type === "list" ? [] : f.type === "boolean" ? false : f.type === "number" ? null : ""]),
  );
}

