# Blog posts

Each post is one file in `content/blog/posts/`, listed in `content/blog/index.ts`.
Its cover image lives in `public/blog/<slug>/cover.webp` (1200×675, WebP).
The page layout and typography are shared (`app/blog/[slug]/page.tsx`,
`.blog-content` in `app/globals.css`), so every post looks the same.

## Writing the body (Markdown)

The body holds the text only: no colours, fonts, underlines or inline HTML.

| Content | Markdown |
| --- | --- |
| Byline ("By … — …") | first line, whole line in `*italics*` |
| Opening (Bismillah, praise) | blockquote, lines joined with `\\` line breaks |
| Section title | `## Title` (use `###` only for a sub-section inside a section) |
| Quran, Hadith, quoted words, poetry | blockquote; the reference on its own line after a `\\` break, e.g. `(Surah Al-Fath, 48:18)` |
| Numbered points | `1. **Term:** text` |
| Unnumbered points | `- **Term:** text` |
| Course / bookstore links at the end | a `-` list of `[link text](url)` |
| "About the Author" note | after a `---` line, the whole paragraph in `*italics*` |

Bold is only for the term that leads a list item. Keep quotation marks and
Arabic text exactly as written. In the TypeScript template string a Markdown
line break is written `\\` (an escaped backslash).

## Adding a post

1. Copy an existing file in `content/blog/posts/`, change every field.
2. Put the cover in `public/blog/<slug>/cover.webp`.
3. Add the post to `STATIC_BLOG_POSTS` in `content/blog/index.ts`.
4. `featuredOnHomepage: true` (with `featuredAt`) lists it on the homepage.
