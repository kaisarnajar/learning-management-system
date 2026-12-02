import type { ComponentPropsWithoutRef, ElementType } from "react";
import ReactMarkdown, { type Components } from "react-markdown";

/** Each block takes its direction from its own text, so an Urdu or Arabic line reads right to left. */
function autoDir<T extends ElementType>(Tag: T) {
  // react-markdown also passes its AST `node`, which must not reach the DOM.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return function AutoDirBlock({ node, ...props }: ComponentPropsWithoutRef<T> & { node?: unknown }) {
    const Element = Tag as ElementType;
    return <Element dir="auto" {...props} />;
  };
}

const components: Components = {
  p: autoDir("p"),
  h2: autoDir("h2"),
  h3: autoDir("h3"),
  li: autoDir("li"),
};

/**
 * The body of a blog post from content/blog. Every post gets the same
 * typography from the `.blog-content` rules in app/globals.css; posts carry
 * no colours or inline styles of their own.
 */
export function BlogMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="blog-content mt-8 text-base leading-relaxed text-foreground">
      <ReactMarkdown components={components}>{markdown}</ReactMarkdown>
    </div>
  );
}
