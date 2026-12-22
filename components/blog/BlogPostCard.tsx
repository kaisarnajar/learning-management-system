import type { BlogPost } from "@/content/blog/types";
import { formatBlogDate } from "@/services/blogs";
import { getBlogExcerpt } from "@/utils/html";
import Image from "next/image";
import Link from "next/link";
import { getBlogPostPath } from "@/utils/blog-path";

type BlogPostCardProps = {
  post: BlogPost;
};

export function BlogPostCard({ post }: BlogPostCardProps) {
  const path = getBlogPostPath(post);
  const summary = getBlogExcerpt(post, 160);

  return (
    <article className="surface-card flex h-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1">
      {post.coverImage && (
        <Link
          href={path}
          aria-label={post.title}
          className="relative block aspect-[16/10] bg-background"
        >
          <Image
            src={post.coverImage.src}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-muted">{formatBlogDate(new Date(post.publishedAt))}</p>
        <h2 className="mt-2 font-serif text-lg font-semibold text-foreground" dir="auto">
          <Link href={path} className="line-clamp-2 block hover:text-gold">
            {post.title}
          </Link>
        </h2>
        <p className="mt-1 text-xs text-muted">By {post.author}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted" dir="auto">{summary}</p>
        <Link
          href={path}
          className="mt-auto pt-4 text-sm font-semibold text-primary hover:underline"
        >
          Read more →
        </Link>
      </div>
    </article>
  );
}
