import Link from "next/link";
import { BlogPostCard } from "@/components/blog/BlogPostCard";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { getFeaturedHomepageBlogPosts } from "@/services/blogs";

export function FeaturedBlogs() {
  const posts = getFeaturedHomepageBlogPosts();

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="bg-surface py-14 sm:py-16 lg:py-20">
      <div className="page-shell">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row sm:items-end">
          <div className="text-center sm:text-left">
            <p className="section-kicker">From the academy</p>
            <SplitSectionTitle muted="Latest" accent="Articles" className="mt-3" />
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Articles and reflections from our teachers and scholars.
            </p>
          </div>
          <Link
            href="/blog"
            className="btn-gold-outline inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-6 text-sm"
          >
            View all articles
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {posts.map((post) => (
            <li key={post.slug}>
              <BlogPostCard post={post} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
