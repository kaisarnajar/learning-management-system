import { HOMEPAGE_FEATURED_BLOGS_MAX } from "@/config/constants/business";
import { BLOG_POSTS } from "@/content/blog";
import type { BlogPost } from "@/content/blog/types";
import { clampPage, paginationArgs, type PaginatedResult } from "@/utils/pagination";

/**
 * Blog posts are published from the codebase (content/blog); there is no
 * writing or approval flow in the app. These readers serve the public /blog
 * pages, the homepage and the mobile API.
 */

export { HOMEPAGE_FEATURED_BLOGS_MAX };

export function formatBlogDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const newestFirst = (a: BlogPost, b: BlogPost) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt);

/** Every post, newest first. */
export function getBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort(newestFirst);
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** The post that used to be served at /blog/<slug> before its slug was shortened. */
export function getBlogPostByPreviousSlug(slug: string): BlogPost | undefined {
  const wanted = slug.normalize("NFC");
  return BLOG_POSTS.find((post) => post.previousSlugs?.some((previous) => previous.normalize("NFC") === wanted));
}

/** The post an old /blog/<database id> link pointed to. */
export function getBlogPostByLegacyId(id: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.legacyId === id);
}

/** Case-insensitive phrase match on title, excerpt, body and author. */
export function blogPostMatches(post: BlogPost, searchQuery?: string): boolean {
  if (!searchQuery) return true;
  const haystack = `${post.title}\n${post.excerpt}\n${post.body}\n${post.author}`.toLowerCase();
  return haystack.includes(searchQuery.toLowerCase());
}

export function getBlogPostsPage(page: number, pageSize: number, searchQuery?: string): PaginatedResult<BlogPost> {
  const matching = getBlogPosts().filter((post) => blogPostMatches(post, searchQuery));
  const { skip, take } = paginationArgs(clampPage(page, matching.length, pageSize), pageSize);
  return { items: matching.slice(skip, skip + take), totalCount: matching.length };
}

/** The homepage "From our blog" posts: featured ones, most recently featured first. */
export function getFeaturedHomepageBlogPosts(): BlogPost[] {
  const featuredTime = (post: BlogPost) => Date.parse(post.featuredAt ?? post.updatedAt);
  return BLOG_POSTS.filter((post) => post.featuredOnHomepage)
    .sort((a, b) => featuredTime(b) - featuredTime(a))
    .slice(0, HOMEPAGE_FEATURED_BLOGS_MAX);
}
