import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { BLOG_POSTS } from "@/content/blog";
import {
  blogPostMatches,
  getBlogPost,
  getBlogPostByLegacyId,
  getBlogPosts,
  getBlogPostsPage,
  getFeaturedHomepageBlogPosts,
  HOMEPAGE_FEATURED_BLOGS_MAX,
} from "@/services/blogs";

describe("content/blog posts", () => {
  it("have unique slugs and legacy ids", () => {
    const slugs = BLOG_POSTS.map((post) => post.slug);
    const legacyIds = BLOG_POSTS.flatMap((post) => (post.legacyId ? [post.legacyId] : []));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(legacyIds).size).toBe(legacyIds.length);
  });

  it.each(BLOG_POSTS.map((post) => [post.slug, post] as const))("%s is complete and follows the format", (_slug, post) => {
    expect(post.title.trim()).not.toBe("");
    expect(post.excerpt.trim()).not.toBe("");
    expect(Number.isNaN(Date.parse(post.publishedAt))).toBe(false);
    expect(Number.isNaN(Date.parse(post.updatedAt))).toBe(false);
    if (post.featuredOnHomepage) expect(post.featuredAt).not.toBeNull();
    if (post.coverImage) expect(existsSync(path.join(process.cwd(), "public", post.coverImage.src))).toBe(true);
    // Text only: no inline HTML, colours or underlines (content/blog/README.md).
    expect(post.body).not.toMatch(/<\/?[a-z][^>]*>/i);
  });
});

describe("blog readers", () => {
  const post = BLOG_POSTS[0];

  it("finds a post by slug and by its old database id", () => {
    expect(getBlogPost(post.slug)).toBe(post);
    expect(getBlogPost("no-such-post")).toBeUndefined();
    if (post.legacyId) expect(getBlogPostByLegacyId(post.legacyId)).toBe(post);
    expect(getBlogPostByLegacyId("no-such-id")).toBeUndefined();
  });

  it("lists posts newest first", () => {
    const dates = getBlogPosts().map((p) => Date.parse(p.publishedAt));
    expect(dates).toEqual([...dates].sort((a, b) => b - a));
  });

  it("pages and clamps like the database lists did", () => {
    const first = getBlogPostsPage(1, 2);
    expect(first.items.map((p) => p.slug)).toEqual(getBlogPosts().slice(0, 2).map((p) => p.slug));
    expect(first.totalCount).toBe(BLOG_POSTS.length);
    const beyond = getBlogPostsPage(999, 2);
    expect(beyond.items.length).toBeGreaterThan(0);
  });

  it("searches title, body and author case-insensitively", () => {
    expect(blogPostMatches(post)).toBe(true);
    expect(blogPostMatches(post, post.title.slice(0, 12).toUpperCase())).toBe(true);
    expect(blogPostMatches(post, post.author.toLowerCase())).toBe(true);
    expect(blogPostMatches(post, "zzz-not-in-any-post")).toBe(false);
    expect(getBlogPostsPage(1, 12, "zzz-not-in-any-post")).toEqual({ items: [], totalCount: 0 });
  });

  it("features at most the homepage maximum, most recently featured first", () => {
    const featured = getFeaturedHomepageBlogPosts();
    expect(featured.length).toBeLessThanOrEqual(HOMEPAGE_FEATURED_BLOGS_MAX);
    expect(featured.every((p) => p.featuredOnHomepage)).toBe(true);
    const times = featured.map((p) => Date.parse(p.featuredAt!));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });
});
