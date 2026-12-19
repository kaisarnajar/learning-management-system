/**
 * A subject landing page served at /learn/<slug> (app/learn/[slug]/page.tsx).
 * Each page answers one search intent ("online Tajweed classes", "Hifz
 * online"), lists the live courses of its categories and ends with FAQs.
 */
export type LearnPage = {
  /** URL segment, ASCII. */
  slug: string;
  /** The <title> (the site template adds " | Darse Quran Academy"). Keep under ~60 characters. */
  metaTitle: string;
  /** Meta description, 120–158 characters. */
  description: string;
  /** Short label for links and breadcrumbs. */
  label: string;
  /** The page H1. */
  heading: string;
  /** One or two sentences under the H1; the direct answer AI tools quote. */
  intro: string;
  /** Course categories (Course.category) whose live courses are listed. Empty: all courses. */
  courseCategories: string[];
  /** Body sections, each rendered as an H2 and Markdown. */
  sections: { heading: string; body: string }[];
  /** Questions and answers, rendered on the page and as FAQPage markup. */
  faqs: { question: string; answer: string }[];
  /** Other /learn slugs to link at the end. */
  related: string[];
  /**
   * "scholar-review": religious explanations were written by the editorial
   * team and still need an academy scholar's check before being marked "approved".
   */
  review: "scholar-review" | "approved";
  /** Adds LocalBusiness markup with the academy's address (the Kashmir page). */
  localBusiness?: boolean;
  /** ISO date of the last content change (sitemap lastmod, dateModified). */
  updatedAt: string;
};
