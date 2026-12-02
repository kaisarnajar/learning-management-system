/** The public URL of a blog post: /blog/<slug>. */
export function getBlogPostPath(post: { slug: string }): string {
  return `/blog/${encodeURIComponent(post.slug)}`;
}
