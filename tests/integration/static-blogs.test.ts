import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/utils/prisma";
import sitemap from "@/app/sitemap";
import { STATIC_BLOG_POSTS } from "@/content/blog";
import { getFeaturedHomepageBlogPosts, getPublishedBlogPostsPaginated } from "@/services/blogs";
import { resetDb, SKIP_WITHOUT_DB } from "../helpers/db";

/** Posts in content/blog show next to database posts, and win over a database copy with the same slug. */
describe.skipIf(SKIP_WITHOUT_DB)("blog posts from content/blog", () => {
  beforeEach(resetDb);

  const moved = STATIC_BLOG_POSTS[0];
  const live = { published: true, approvalStatus: "APPROVED" as const, body: "Body text here" };

  it("lists file and database posts newest first, without the database copy of a moved post", async () => {
    await prisma.blogPost.create({ data: { ...live, title: "Old copy", slug: moved.slug, featuredOnHomepage: true, featuredAt: new Date() } });
    await prisma.blogPost.create({ data: { ...live, title: "Newer DB post", slug: "newer-db-post", createdAt: new Date("2099-01-01") } });

    const { items, totalCount } = await getPublishedBlogPostsPaginated(1, 12);
    expect(items.map((post) => post.title)).toEqual(["Newer DB post", ...STATIC_BLOG_POSTS.map((post) => post.title)]);
    expect(totalCount).toBe(1 + STATIC_BLOG_POSTS.length);

    const featured = await getFeaturedHomepageBlogPosts();
    expect(featured.some((post) => post.title === "Old copy")).toBe(false);
  });

  it("pages and searches across both kinds", async () => {
    await prisma.blogPost.create({ data: { ...live, title: "Database only", slug: "database-only", createdAt: new Date("2000-01-01") } });

    const firstPage = await getPublishedBlogPostsPaginated(1, 1);
    expect(firstPage.items).toHaveLength(1);
    expect(firstPage.totalCount).toBe(1 + STATIC_BLOG_POSTS.length);

    const found = await getPublishedBlogPostsPaginated(1, 12, "database only");
    expect(found.items.map((post) => post.title)).toEqual(["Database only"]);
  });

  it("puts each file post in the sitemap once", async () => {
    await prisma.blogPost.create({ data: { ...live, title: "Old copy", slug: moved.slug } });

    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.filter((url) => url.endsWith(`/blog/${moved.slug}`))).toHaveLength(1);
  });
});
