import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { STATIC_BLOG_POSTS } from "@/content/blog";
import {
  getStaticBlogPost,
  getStaticBlogPostByLegacyId,
  staticBlogAsListItem,
  staticBlogMatches,
} from "@/services/static-blogs";

describe("content/blog posts", () => {
  it("have unique slugs and legacy ids", () => {
    const slugs = STATIC_BLOG_POSTS.map((post) => post.slug);
    const legacyIds = STATIC_BLOG_POSTS.flatMap((post) => (post.legacyId ? [post.legacyId] : []));
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(legacyIds).size).toBe(legacyIds.length);
  });

  it.each(STATIC_BLOG_POSTS.map((post) => [post.slug, post] as const))("%s is complete and follows the format", (_slug, post) => {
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

describe("static blog helpers", () => {
  const post = STATIC_BLOG_POSTS[0];

  it("finds a post by slug and by its old database id", () => {
    expect(getStaticBlogPost(post.slug)).toBe(post);
    expect(getStaticBlogPost("no-such-post")).toBeUndefined();
    if (post.legacyId) expect(getStaticBlogPostByLegacyId(post.legacyId)).toBe(post);
  });

  it("shapes a post like a database post for the cards", () => {
    const item = staticBlogAsListItem(post);
    expect(item.slug).toBe(post.slug);
    expect(item.createdAt).toEqual(new Date(post.publishedAt));
    expect(item.createdBy).toEqual({ name: post.author });
    expect(item.images.map((image) => image.imagePath)).toEqual(post.coverImage ? [post.coverImage.src] : []);
  });

  it("searches title, body and author case-insensitively", () => {
    expect(staticBlogMatches(post)).toBe(true);
    expect(staticBlogMatches(post, post.title.slice(0, 12).toUpperCase())).toBe(true);
    expect(staticBlogMatches(post, post.author.toLowerCase())).toBe(true);
    expect(staticBlogMatches(post, "zzz-not-in-any-post")).toBe(false);
  });
});
