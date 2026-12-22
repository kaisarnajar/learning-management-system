import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BlogMarkdown } from "@/components/blog/BlogMarkdown";
import { BLOG_POSTS } from "@/content/blog";
import { blogBodyHtml, blogPostAppId, blogPostForApp, getBlogPostByAppId } from "@/services/blog-api";
import { sanitizeRichText } from "@/services/rich-text";

/**
 * The website's rendering of a post body, without the wrapping div and
 * without the <link rel="preload"> tags React puts first for a post's images.
 */
function websiteHtml(markdown: string): string {
  return renderToStaticMarkup(<BlogMarkdown markdown={markdown} />)
    .replace(/^(?:<link [^>]*>)+/, "")
    .replace(/^<div[^>]*>|<\/div>$/g, "");
}

describe("blog posts for the app", () => {
  it.each(BLOG_POSTS.map((post) => [post.slug, post] as const))("%s: the app gets the same HTML as the website", (_slug, post) => {
    expect(blogBodyHtml(post)).toBe(sanitizeRichText(websiteHtml(post.body)));
  });

  it("gives each post its old database id, or its slug, and finds it by either", () => {
    for (const post of BLOG_POSTS) {
      expect(blogPostAppId(post)).toBe(post.legacyId ?? post.slug);
      expect(getBlogPostByAppId(blogPostAppId(post))).toBe(post);
      expect(getBlogPostByAppId(post.slug)).toBe(post);
      for (const previousSlug of post.previousSlugs ?? []) {
        expect(getBlogPostByAppId(previousSlug)).toBe(post);
      }
    }
  });

  it("sends the cover as the post's only image and no likes or comments", () => {
    const post = BLOG_POSTS[0];
    const dto = blogPostForApp(post);
    expect(dto.images).toEqual(post.coverImage ? [{ id: `${post.slug}:cover`, imagePath: post.coverImage.src, caption: null, sortOrder: 0 }] : []);
    expect(dto).not.toHaveProperty("likeCount");
    expect(dto).not.toHaveProperty("comments");
  });
});
