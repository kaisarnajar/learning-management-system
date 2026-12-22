import type { Element, Root, RootContent } from "hast";
import { toHtml } from "hast-util-to-html";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import type { BlogPost } from "@/content/blog/types";
import { getBlogPost, getBlogPostByLegacyId, getBlogPostByPreviousSlug } from "@/services/blogs";
import { sanitizeRichText } from "@/services/rich-text";
import { getBlogPostPath } from "@/utils/blog-path";

/** Blocks that take their direction from their own text, as on the website (components/blog/BlogMarkdown.tsx). */
const AUTO_DIR_TAGS = new Set(["p", "h2", "h3", "li"]);

function addAutoDir(node: Root | RootContent): void {
  if (node.type === "element" && AUTO_DIR_TAGS.has(node.tagName)) (node as Element).properties.dir = "auto";
  if ("children" in node) node.children.forEach(addAutoDir);
}

const markdownToHast = unified().use(remarkParse).use(remarkRehype);

/**
 * A post's Markdown body as HTML: the mobile app renders HTML, as it does for
 * fatwa answers. Same Markdown parser as the website (react-markdown); raw
 * HTML in the Markdown is not rendered.
 */
export function blogBodyHtml(post: Pick<BlogPost, "body">): string {
  const tree = markdownToHast.runSync(markdownToHast.parse(post.body)) as Root;
  addAutoDir(tree);
  return sanitizeRichText(toHtml(tree));
}

/**
 * The app's id for a post: the database id it had before posts moved to
 * content/blog (so links the app already holds keep opening it), else its slug.
 */
export function blogPostAppId(post: BlogPost): string {
  return post.legacyId ?? post.slug;
}

/** The post an app id, current slug, or pre-shortening slug names. */
export function getBlogPostByAppId(id: string): BlogPost | undefined {
  return getBlogPostByLegacyId(id) ?? getBlogPost(id) ?? getBlogPostByPreviousSlug(id);
}

/** A post as the mobile API sends it (/api/v1/blog, /api/v1/blog/{id}, /api/v1/home). */
export function blogPostForApp(post: BlogPost) {
  return {
    id: blogPostAppId(post),
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    body: blogBodyHtml(post),
    createdAt: post.publishedAt,
    updatedAt: post.updatedAt,
    featuredOnHomepage: post.featuredOnHomepage,
    featuredAt: post.featuredAt,
    images: post.coverImage
      ? [{ id: `${post.slug}:cover`, imagePath: post.coverImage.src, caption: null, sortOrder: 0 }]
      : [],
    createdBy: { name: post.author },
    publicPath: getBlogPostPath(post),
  };
}
