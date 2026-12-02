import type { BlogImage, BlogPost, Prisma } from "@prisma/client";
import { BRAND_CONFIG } from "@/config/brand";
import { BLOG_PUBLIC_WHERE } from "@/services/blog-approval";
import { resolveHomepageFeaturedUpdate } from "@/services/homepage-featured";
import { type PaginatedResult } from "@/utils/pagination";
import { prisma } from "@/utils/prisma";
import { buildSearchOr } from "@/utils/text-search";
import { withDbErrorHandling } from "@/utils/db-error";
import { paginateQuery } from "@/utils/prisma-utils";
import { cache } from "react";
import { HOMEPAGE_FEATURED_BLOGS_MAX } from "@/config/constants/business";
import { STATIC_BLOG_POSTS } from "@/content/blog";
import { STATIC_BLOG_SLUGS, staticBlogAsListItem, staticBlogMatches } from "@/services/static-blogs";

/** Database posts whose slug now belongs to a post in content/blog are hidden (the file wins). */
const NOT_A_STATIC_BLOG: Prisma.BlogPostWhereInput = {
  OR: [{ slug: null }, { slug: { notIn: [...STATIC_BLOG_SLUGS] } }],
};

function adminBlogPostsWhere(searchQuery?: string) {
  if (!searchQuery) return undefined;
  return buildSearchOr(
    ["title"],
    [{ relation: "createdBy", fields: ["name", "email"] }],
    searchQuery,
  );
}

export { HOMEPAGE_FEATURED_BLOGS_MAX };

export type BlogPostWithImages = BlogPost & {
  images: BlogImage[];
  createdBy: { name: string | null; email?: string | null } | null;
};

export function formatBlogDate(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatBlogAuthorName(
  createdBy: { name: string | null; email?: string | null } | null,
): string {
  return createdBy?.name?.trim() || createdBy?.email?.trim() || `${BRAND_CONFIG.name}`;
}

export function isBlogPubliclyVisible(post: Pick<BlogPost, "published" | "approvalStatus">): boolean {
  return post.published && post.approvalStatus === "APPROVED";
}

export async function getFeaturedHomepageBlogPosts(): Promise<BlogPostWithImages[]> {
  const posts = await withDbErrorHandling(() => prisma.blogPost.findMany({
      where: { featuredOnHomepage: true, ...NOT_A_STATIC_BLOG },
      orderBy: [{ featuredAt: "desc" }, { updatedAt: "desc" }],
      take: HOMEPAGE_FEATURED_BLOGS_MAX,
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        createdBy: { select: { name: true } },
      },
    }), "Database operation failed");

  const staticPosts = STATIC_BLOG_POSTS.filter((post) => post.featuredOnHomepage).map(staticBlogAsListItem);
  const featuredTime = (post: BlogPostWithImages) => (post.featuredAt ?? post.updatedAt).getTime();
  return [...posts.filter(isBlogPubliclyVisible), ...staticPosts]
    .sort((a, b) => featuredTime(b) - featuredTime(a))
    .slice(0, HOMEPAGE_FEATURED_BLOGS_MAX);
}

export async function getFeaturedHomepageBlogCount(): Promise<number> {
  const posts = await withDbErrorHandling(() => prisma.blogPost.findMany({
      where: { featuredOnHomepage: true },
      select: { published: true, approvalStatus: true },
    }), "Database operation failed");
  return posts.filter(isBlogPubliclyVisible).length;
}

export async function resolveBlogFeaturedUpdate(options: {
  post: Pick<BlogPost, "published" | "approvalStatus" | "featuredOnHomepage" | "featuredAt">;
  requestFeatured: boolean;
}) {
  const featuredCount = await getFeaturedHomepageBlogCount();
  return resolveHomepageFeaturedUpdate({
    isEligible: isBlogPubliclyVisible(options.post),
    requestFeatured: options.requestFeatured,
    currentlyFeatured: options.post.featuredOnHomepage,
    currentFeaturedAt: options.post.featuredAt,
    featuredCount,
    maxFeatured: HOMEPAGE_FEATURED_BLOGS_MAX,
    resourceLabel: "blogs",
  });
}

const blogPostPublicInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  createdBy: { select: { name: true } },
} as const;

/**
 * Published database posts only, for the mobile API (/api/v1/blog), whose
 * clients expect HTML bodies and database ids.
 */
export async function getPublishedDatabaseBlogPostsPaginated(
  page: number,
  pageSize: number,
  searchQuery?: string,
): Promise<PaginatedResult<BlogPostWithImages>> {
  const searchWhere = searchQuery ? buildSearchOr(["title", "excerpt", "body"], [{ relation: "createdBy", fields: ["name"] }], searchQuery) : undefined;
  const where = searchWhere ? { AND: [BLOG_PUBLIC_WHERE, searchWhere] } : BLOG_PUBLIC_WHERE;
  return paginateQuery<BlogPostWithImages>(prisma.blogPost, {
    where,
    orderBy: { createdAt: "desc" },
    include: blogPostPublicInclude,
  }, page, pageSize);
}

/** The public /blog list: posts from content/blog and from the database, newest first. */
export async function getPublishedBlogPostsPaginated(
  page: number,
  pageSize: number,
  searchQuery?: string,
): Promise<PaginatedResult<BlogPostWithImages>> {
  const searchWhere = searchQuery ? buildSearchOr(["title", "excerpt", "body"], [{ relation: "createdBy", fields: ["name"] }], searchQuery) : undefined;
  const where: Prisma.BlogPostWhereInput = {
    AND: [BLOG_PUBLIC_WHERE, NOT_A_STATIC_BLOG, ...(searchWhere ? [searchWhere as Prisma.BlogPostWhereInput] : [])],
  };
  // While posts move from the database to content/blog, both lists are merged
  // here: there are only a handful, so the database rows are read in full.
  const dbPosts = await withDbErrorHandling(() => prisma.blogPost.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: blogPostPublicInclude,
    }), "Database operation failed");
  const staticPosts = STATIC_BLOG_POSTS.filter((post) => staticBlogMatches(post, searchQuery)).map(staticBlogAsListItem);
  const all = [...dbPosts, ...staticPosts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const start = (Math.max(1, page) - 1) * pageSize;
  return { items: all.slice(start, start + pageSize), totalCount: all.length };
}

export const BLOG_COMMENTS_PAGE_SIZE = 20;

const blogCommentInclude = {
  user: { select: { id: true, name: true, image: true } },
} as const;

function findPublishedBlogPost(where: Prisma.BlogPostWhereInput, viewerUserId?: string) {
  return withDbErrorHandling(() => prisma.blogPost.findFirst({
      where: { ...where, ...BLOG_PUBLIC_WHERE },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        // Never select e-mail addresses here: this payload is rendered on a
        // public page and serialised to the client.
        createdBy: { select: { name: true, image: true } },
        _count: { select: { likes: true, comments: true } },
        likes: viewerUserId ? { where: { userId: viewerUserId }, select: { userId: true } } : false,
        comments: {
          orderBy: { createdAt: "desc" },
          take: BLOG_COMMENTS_PAGE_SIZE,
          include: blogCommentInclude,
        },
      },
    }), "Database operation failed");
}

/**
 * A published post by id (the mobile API): like/comment counts via _count,
 * only the viewer's own like row (to know whether they liked it) and the
 * first page of comments.
 */
export const getPublishedBlogPostById = cache(async (id: string, viewerUserId?: string) => {
  return findPublishedBlogPost({ id }, viewerUserId);
});

/**
 * The same post for the public detail page, looked up by the /blog/<segment>
 * URL: its slug, or its id for links made before posts had slugs (the page
 * then redirects to the slug URL). Memoised per request so generateMetadata
 * and the page share one query.
 */
export const getPublishedBlogPostBySlugOrId = cache(async (segment: string, viewerUserId?: string) => {
  const bySlug = await findPublishedBlogPost({ slug: segment }, viewerUserId);
  return bySlug ?? findPublishedBlogPost({ id: segment }, viewerUserId);
});

/** The next page of comments for a public post (newest first), offset by `skip`. */
export async function getBlogCommentsPage(blogPostId: string, skip: number) {
  return withDbErrorHandling(() => prisma.blogComment.findMany({
      where: { blogPostId, blogPost: BLOG_PUBLIC_WHERE },
      orderBy: { createdAt: "desc" },
      skip: Math.max(0, skip),
      take: BLOG_COMMENTS_PAGE_SIZE,
      include: blogCommentInclude,
    }), "Database operation failed");
}

const blogPostAdminInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  createdBy: { select: { name: true, email: true } },
} as const;

export async function getAllBlogPostsForAdminPaginated(
  page: number,
  pageSize: number,
  searchQuery?: string,
): Promise<PaginatedResult<BlogPostWithImages>> {
  const where = adminBlogPostsWhere(searchQuery);
  return paginateQuery<BlogPostWithImages>(prisma.blogPost, {
    where,
    orderBy: { createdAt: "desc" },
    include: blogPostAdminInclude,
  }, page, pageSize);
}

export async function getBlogPostForAdmin(id: string) {
  return withDbErrorHandling(() => prisma.blogPost.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        createdBy: { select: { name: true, email: true } },
      },
    }), "Database operation failed");
}

export async function getTeacherBlogPostsPaginated(
  userId: string,
  page: number,
  pageSize: number,
): Promise<PaginatedResult<BlogPostWithImages>> {
  const where = { createdById: userId };
  return paginateQuery<BlogPostWithImages>(prisma.blogPost, {
    where,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      createdBy: { select: { name: true, email: true } },
    },
  }, page, pageSize);
}

export async function getBlogPostForTeacher(id: string, userId: string) {
  return withDbErrorHandling(() => prisma.blogPost.findFirst({
      where: { id, createdById: userId },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
      },
    }), "Database operation failed");
}
