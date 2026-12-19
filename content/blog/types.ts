/**
 * A blog post published from the codebase (content/blog/posts/*.ts).
 * See content/blog/README.md for how a post is written and formatted.
 */
export type BlogPost = {
  /** URL segment: the post is served at /blog/<slug>. If it ever changes, keep the old one in previousSlugs. */
  slug: string;
  /** The id the post had in the database, so old /blog/<id> links redirect to /blog/<slug>. */
  legacyId?: string;
  /** Earlier slugs of the post; /blog/<previous slug> gets a 308 to /blog/<slug>. */
  previousSlugs?: string[];
  title: string;
  /** One or two sentences for the cards, the page lead and search results. */
  excerpt: string;
  /** Shown under the title ("12 March 2026 · <author>"). */
  author: string;
  /** The author's public teacher profile (/teachers/<id>), when the author is one of the academy's teachers. */
  authorTeacherId?: string;
  /** ISO 8601 timestamps. */
  publishedAt: string;
  updatedAt: string;
  /** Listed in the homepage "From our blog" section, newest featuredAt first. */
  featuredOnHomepage: boolean;
  featuredAt: string | null;
  /** Served from public/blog/<post file name>/. */
  coverImage: { src: string; alt: string; width: number; height: number } | null;
  /** Markdown (CommonMark), formatted as described in content/blog/README.md. */
  body: string;
};
