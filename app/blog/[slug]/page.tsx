import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { BlogMarkdown } from "@/components/blog/BlogMarkdown";
import { JsonLd } from "@/components/site/JsonLd";
import { BRAND_CONFIG } from "@/config/brand";
import type { BlogPost } from "@/content/blog/types";
import { formatBlogDate, getBlogPost, getBlogPostByLegacyId, getBlogPostByPreviousSlug } from "@/services/blogs";
import { getBlogPostingSchema, getBreadcrumbSchema } from "@/services/seo-schema";
import { getBlogPostPath } from "@/utils/blog-path";

type PageProps = {
  params: Promise<{ slug: string }>;
};

/** The URL segment as text; a segment that is still percent-encoded is decoded. */
function segmentOf(raw: string): string {
  try {
    return decodeURIComponent(raw).normalize("NFC");
  } catch {
    return raw;
  }
}

/**
 * The post for /blog/<slug>. An old /blog/<database id> link (from before
 * posts moved to content/blog) or a previous, longer slug gets a 308 to
 * /blog/<slug>, so shared links keep working and search engines move to the new URL.
 */
async function loadPost(params: PageProps["params"]): Promise<BlogPost> {
  const segment = segmentOf((await params).slug);
  const post = getBlogPost(segment);
  if (post) return post;
  const moved = getBlogPostByPreviousSlug(segment) ?? getBlogPostByLegacyId(segment);
  if (moved) permanentRedirect(getBlogPostPath(moved));
  notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await loadPost(params);
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const postUrl = `${baseUrl}${getBlogPostPath(post)}`;
  const imageUrl = post.coverImage?.src ?? BRAND_CONFIG.seo.openGraphImage;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: postUrl },
    openGraph: {
      title: `${post.title} | ${BRAND_CONFIG.name}`,
      description: post.excerpt,
      url: postUrl,
      siteName: BRAND_CONFIG.name,
      type: "article",
      publishedTime: post.publishedAt,
      authors: [post.author],
      images: [{ url: imageUrl, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [imageUrl],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const post = await loadPost(params);
  const path = getBlogPostPath(post);

  const blogPostingSchema = getBlogPostingSchema({
    path,
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
    authorName: post.author,
    authorTeacherId: post.authorTeacherId,
    createdAt: new Date(post.publishedAt),
    updatedAt: new Date(post.updatedAt),
    imageUrl: post.coverImage?.src,
  });
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: post.title, url: path },
  ]);

  return (
    <>
      <PageHero
        title={<span dir="auto">{post.title}</span>}
        description={<span dir="auto">{post.excerpt}</span>}
      />

      <div className="bg-background py-10 sm:py-12">
        <div className="page-shell">
          <JsonLd data={[blogPostingSchema, breadcrumbSchema]} />
          <Link
            href="/blog"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary transition-colors hover:text-gold"
          >
            ← All blog posts
          </Link>

          <article className="surface-card mx-auto mt-5 max-w-3xl p-6 sm:p-10">
            <p className="text-sm text-muted">
              {formatBlogDate(new Date(post.publishedAt))} ·{" "}
              {post.authorTeacherId ? (
                <Link
                  href={`/teachers/${post.authorTeacherId}`}
                  className="font-medium text-gold hover:underline"
                  rel="author"
                >
                  {post.author}
                </Link>
              ) : (
                post.author
              )}
            </p>

            {post.coverImage && (
              <figure className="mt-6 overflow-hidden rounded-2xl border border-border bg-background">
                <Image
                  src={post.coverImage.src}
                  alt={post.coverImage.alt}
                  width={post.coverImage.width}
                  height={post.coverImage.height}
                  className="h-auto w-full object-contain"
                  sizes="(max-width: 768px) 100vw, 768px"
                  priority
                />
              </figure>
            )}

            <BlogMarkdown markdown={post.body} />
          </article>
        </div>
      </div>
    </>
  );
}
