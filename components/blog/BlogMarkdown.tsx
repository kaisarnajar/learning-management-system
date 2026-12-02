import ReactMarkdown from "react-markdown";

/**
 * The body of a blog post from content/blog. Every post gets the same
 * typography from the `.blog-content` rules in app/globals.css; posts carry
 * no colours or inline styles of their own.
 */
export function BlogMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="blog-content mt-8 text-base leading-relaxed text-foreground" dir="auto">
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </div>
  );
}
