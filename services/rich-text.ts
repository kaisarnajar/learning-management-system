import sanitizeHtml from "sanitize-html";

/**
 * Allow-list sanitiser for rich text authored in the in-app editor
 * (fatwa answers) and for blog bodies sent to the app as HTML
 * (services/blog-api.ts). Everything not listed here is stripped:
 * script/style/iframe/svg/object, every `on*` handler, `javascript:` and
 * `data:` URLs, inline styles other than text colour.
 *
 * Call it on write (before persisting) and again on read (before
 * `dangerouslySetInnerHTML`) so rows stored before this sanitiser existed
 * are safe too. It is isomorphic: the client editor uses it as well.
 */
const ALLOWED_TAGS = [
  "p", "br", "h1", "h2", "h3", "h4",
  "ul", "ol", "li", "blockquote",
  "strong", "b", "em", "i", "u", "s", "sub", "sup",
  "a", "span", "div", "font", "hr",
];

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ["href", "target", "rel"],
    span: ["dir", "style"],
    div: ["dir", "style"],
    p: ["dir", "style"],
    // The editor's justify buttons write `style="text-align: …"` on whichever
    // block holds the caret, headings and list items included.
    h1: ["dir", "style"], h2: ["dir", "style"], h3: ["dir", "style"], h4: ["dir", "style"],
    li: ["dir", "style"], blockquote: ["dir", "style"],
    font: ["color"],
  },
  allowedStyles: {
    "*": {
      color: [/^#[0-9a-fA-F]{3,8}$/, /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/, /^[a-z]{3,20}$/],
      "text-align": [/^(left|right|center|justify)$/],
    },
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesAppliedToAttributes: ["href"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: {
        ...attribs,
        rel: "noopener noreferrer nofollow",
        ...(attribs.target === "_blank" ? { target: "_blank" } : {}),
      },
    }),
  },
};

export function sanitizeRichText(html: string | null | undefined): string {
  if (!html) return "";
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

/** True when the editor should accept this link target. */
export function isAllowedLinkUrl(url: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(url.trim());
}
