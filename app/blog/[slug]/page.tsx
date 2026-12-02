import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Section } from "@/components/site/Section";
import { formatBlogDate, getPublishedBlogPostBySlugOrId } from "@/services/blogs";
import { getBlogPostPath } from "@/utils/blog-path";
import { auth } from "@/services/auth";
import { isAdminSession } from "@/services/admin";
import { BlogEngagement } from "./BlogEngagement";
import { getBlogExcerpt, stripHtml } from "@/utils/html";
import { sanitizeRichText } from "@/services/rich-text";

import { BRAND_CONFIG } from "@/config/brand";
import { JsonLd } from "@/components/site/JsonLd";
import { getBlogPostingSchema, getBreadcrumbSchema } from "@/services/seo-schema";
import { getStaticBlogPost, getStaticBlogPostByLegacyId } from "@/services/static-blogs";
import type { StaticBlogPost } from "@/content/blog/types";
import { BlogMarkdown } from "@/components/blog/BlogMarkdown";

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
 * The post for /blog/<segment>. An old /blog/<id> link, or any other URL that
 * is not the post's own, gets a 308 to /blog/<slug> so shared links keep
 * working and search engines move to the new URL.
 */
async function loadPost(params: PageProps["params"], viewerUserId?: string) {
  const segment = segmentOf((await params).slug);
  const moved = getStaticBlogPostByLegacyId(segment);
  if (moved) permanentRedirect(getBlogPostPath({ id: moved.slug, slug: moved.slug }));
  const post = await getPublishedBlogPostBySlugOrId(segment, viewerUserId);
  if (!post) notFound();
  if (post.slug && post.slug !== segment) permanentRedirect(getBlogPostPath(post));
  return post;
}

function staticPostMetadata(post: StaticBlogPost): Metadata {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const postUrl = `${baseUrl}${getBlogPostPath({ id: post.slug, slug: post.slug })}`;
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

/** A post from content/blog: same layout for every post, no likes or comments. */
function StaticBlogArticle({ post }: { post: StaticBlogPost }) {
  const path = getBlogPostPath({ id: post.slug, slug: post.slug });
  const blogPostingSchema = getBlogPostingSchema({
    path,
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
    authorName: post.author,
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
    <Section>
      <JsonLd data={[blogPostingSchema, breadcrumbSchema]} />
      <Link href="/blog" className="text-sm font-medium text-gold hover:underline">
        ← All blog posts
      </Link>

      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl" dir="auto">{post.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {formatBlogDate(new Date(post.publishedAt))} · {post.author}
        </p>

        {post.coverImage && (
          <figure className="mt-6 overflow-hidden rounded-xl border border-border bg-background">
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

        <p className="mt-6 text-lg leading-relaxed text-muted" dir="auto">{post.excerpt}</p>

        <BlogMarkdown markdown={post.body} />
      </article>
    </Section>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const staticPost = getStaticBlogPost(segmentOf((await params).slug));
  if (staticPost) return staticPostMetadata(staticPost);
  const post = await loadPost(params);

  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const postUrl = `${baseUrl}${getBlogPostPath(post)}`;
  const description = getBlogExcerpt(post, 160);
  const imageUrl = post.images && post.images.length > 0 ? post.images[0].imagePath : BRAND_CONFIG.seo.openGraphImage;

  return {
    title: post.title,
    description: description,
    alternates: {
      canonical: postUrl,
    },
    openGraph: {
      title: `${post.title} | ${BRAND_CONFIG.name}`,
      description: description,
      url: postUrl,
      siteName: BRAND_CONFIG.name,
      type: "article",
      publishedTime: new Date(post.createdAt).toISOString(),
      authors: post.createdBy?.name ? [post.createdBy.name] : [BRAND_CONFIG.name],
      images: [
        {
          url: imageUrl,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: description,
      images: [imageUrl],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const staticPost = getStaticBlogPost(segmentOf((await params).slug));
  if (staticPost) return <StaticBlogArticle post={staticPost} />;

  const session = await auth();
  const currentUserId = session?.user?.id;
  const post = await loadPost(params, currentUserId);

  const isAdmin = isAdminSession(session);
  const initialHasLiked = Boolean(currentUserId) && post.likes.length > 0;


  const blogPostingSchema = getBlogPostingSchema({
    path: getBlogPostPath(post),
    title: post.title,
    excerpt: post.excerpt ?? undefined,
    body: post.body,
    authorName: post.createdBy?.name ?? undefined,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    imageUrl: post.images && post.images.length > 0 ? post.images[0].imagePath : undefined,
  });

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Blog", url: "/blog" },
    { name: post.title, url: getBlogPostPath(post) },
  ]);

  return (
    <Section>
      <JsonLd data={[blogPostingSchema, breadcrumbSchema]} />
      <Link href="/blog" className="text-sm font-medium text-gold hover:underline">
        ← All blog posts
      </Link>

      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl" dir="auto">{post.title}</h1>
        <p className="mt-2 text-sm text-muted">
          {formatBlogDate(post.createdAt)}
          {post.createdBy?.name ? ` · ${post.createdBy.name}` : ""}
        </p>

        {post.images.length > 0 && (
          <div className="mt-6 space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">Gallery</h2>
            {post.images.map((img) => (
              <figure
                key={img.id}
                className="overflow-hidden rounded-xl border border-border bg-background"
              >
                <div className="relative w-full">
                  <Image
                    src={img.imagePath}
                    alt={img.caption ?? ""}
                    width={1200}
                    height={800}
                    className="h-auto w-full object-contain"
                    sizes="(max-width: 768px) 100vw, 768px"
                  />
                </div>
                {img.caption && (
                  <figcaption className="px-4 py-2 text-center text-sm text-muted">
                    {img.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {post.excerpt && (
          <p className="mt-6 text-lg leading-relaxed text-muted" dir="auto">{stripHtml(post.excerpt)}</p>
        )}

        <div
          dangerouslySetInnerHTML={{ __html: sanitizeRichText(post.body) }}
          className="blog-content mt-8 text-base leading-relaxed text-foreground"
        />

        <BlogEngagement
          blogPostId={post.id}
          blogPostPath={getBlogPostPath(post)}
          initialLikeCount={post._count.likes}
          initialHasLiked={initialHasLiked}
          initialComments={post.comments}
          totalComments={post._count.comments}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
        />
      </article>
    </Section>
  );
}
