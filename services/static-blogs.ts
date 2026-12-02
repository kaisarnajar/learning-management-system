import { STATIC_BLOG_POSTS } from "@/content/blog";
import type { StaticBlogPost } from "@/content/blog/types";
import type { BlogPostWithImages } from "@/services/blogs";

/**
 * Blog posts kept in the codebase (content/blog), shaped like database posts
 * so the list, the cards and the homepage show both kinds while posts are
 * moved over. A post in content/blog wins over a database post with the same
 * slug.
 */
export const STATIC_BLOG_SLUGS: readonly string[] = STATIC_BLOG_POSTS.map((post) => post.slug);

export function getStaticBlogPost(slug: string): StaticBlogPost | undefined {
  return STATIC_BLOG_POSTS.find((post) => post.slug === slug);
}

/** The post an old /blog/<database id> link pointed to. */
export function getStaticBlogPostByLegacyId(id: string): StaticBlogPost | undefined {
  return STATIC_BLOG_POSTS.find((post) => post.legacyId === id);
}

export function staticBlogAsListItem(post: StaticBlogPost): BlogPostWithImages {
  const id = `static:${post.slug}`;
  const createdAt = new Date(post.publishedAt);
  return {
    id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
    published: true,
    approvalStatus: "APPROVED",
    featuredOnHomepage: post.featuredOnHomepage,
    featuredAt: post.featuredAt ? new Date(post.featuredAt) : null,
    createdById: null,
    createdAt,
    updatedAt: new Date(post.updatedAt),
    images: post.coverImage
      ? [{ id: `${id}:cover`, blogPostId: id, imagePath: post.coverImage.src, caption: null, sortOrder: 0, createdAt }]
      : [],
    createdBy: { name: post.author },
  };
}

/** Case-insensitive match on title, excerpt, body and author, like the database search. */
export function staticBlogMatches(post: StaticBlogPost, searchQuery?: string): boolean {
  if (!searchQuery) return true;
  const haystack = `${post.title}\n${post.excerpt}\n${post.body}\n${post.author}`.toLowerCase();
  return haystack.includes(searchQuery.toLowerCase());
}
