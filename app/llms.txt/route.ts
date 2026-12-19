import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { BRAND_CONFIG } from "@/config/brand";
import { BLOG_POSTS } from "@/content/blog";
import { LEARN_PAGES } from "@/content/learn/pages";
import { listPublicCourseSummaries } from "@/services/courses";
import { getFeeFrequencySuffix } from "@/services/fee-frequency";
import { plainTextFromMarkdown, toMetaDescription } from "@/services/seo-schema";
import { getBlogPostPath } from "@/utils/blog-path";

/**
 * /llms.txt (https://llmstxt.org): a plain Markdown summary of the academy for
 * AI assistants and agents, with links to the pages worth reading.
 * Regenerated at most once an hour, like the sitemap.
 */
export const revalidate = 3600;

const PAGES: { path: string; title: string; note: string }[] = [
  { path: "/courses", title: "All courses", note: "every open course with fees, start dates and teachers" },
  { path: "/faq", title: "FAQ", note: "classes, female teachers, languages, certificates, fees and enrollment" },
  { path: "/teachers", title: "Teachers", note: "profiles of the academy's teachers" },
  { path: "/about", title: "About the academy", note: "mission, history and contact details" },
  { path: "/blog", title: "Blog", note: "articles on the Quran, Hifz, Tajweed and Islamic history" },
  { path: "/fatwa", title: "Fatwa (Islamic Q&A)", note: "questions answered by the academy's scholars" },
  { path: "/library", title: "Library", note: "free Islamic books and resources" },
  { path: "/bookstore", title: "Bookstore", note: "Islamic books for sale" },
  { path: "/contact", title: "Contact", note: "WhatsApp, phone and email" },
];

async function loadCourses() {
  try {
    return await listPublicCourseSummaries();
  } catch (error) {
    // The build may run without a database (CI); the first revalidation fills the list in.
    if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) return [];
    throw error;
  }
}

export async function GET() {
  const base = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const courses = await loadCourses();
  const { contact, postalAddress } = BRAND_CONFIG;

  const lines: string[] = [
    `# ${BRAND_CONFIG.name}`,
    "",
    `> ${BRAND_CONFIG.name} (${BRAND_CONFIG.arabicName}) is an online Quran and Islamic studies academy based in Kashmir, India, founded in ${BRAND_CONFIG.foundingYear}. It teaches Quran reading (Qaida), Tajweed, Hifz (memorization), Arabic and Islamic studies to kids and adults worldwide in live classes on Google Meet.`,
    "",
    "## Key facts",
    "",
    "- Classes: live online on Google Meet, in small groups or one-to-one",
    `- Languages of teaching: ${BRAND_CONFIG.teachingLanguages.join(", ")}`,
    "- Female teachers: available for sisters and girls",
    "- Certificate: yes, on completing a course",
    "- Fees: in Indian rupees (INR); an enrollment fee plus a monthly fee per course; all common payment methods accepted; fees are non-refundable",
    `- Contact: WhatsApp/phone ${contact.phone}, email ${contact.email}`,
    `- Address: ${postalAddress.streetAddress}, ${postalAddress.addressRegion} ${postalAddress.postalCode}, India`,
    "",
    "## Courses",
    "",
  ];

  if (courses.length === 0) {
    lines.push(`- [All courses](${base}/courses)`);
  }
  for (const course of courses) {
    const fee = course.monthlyFeeInrPaise > 0
      ? `₹${Math.round(course.monthlyFeeInrPaise / 100)} ${getFeeFrequencySuffix(course.feeFrequency)}`
      : "free";
    const facts = [course.category, course.level, course.duration, `start date: ${course.startDate}`, fee];
    if (course.status === "COMING_SOON") facts.push("coming soon");
    if (course.teacher?.name) facts.push(`teacher ${course.teacher.name}`);
    const summary = toMetaDescription(plainTextFromMarkdown(course.description), 200);
    lines.push(`- [${course.title}](${base}/courses/${course.id}): ${facts.join("; ")}. ${summary}`);
  }

  lines.push("", "## Subjects", "");
  for (const page of LEARN_PAGES) lines.push(`- [${page.heading}](${base}/learn/${page.slug}): ${page.intro}`);

  lines.push("", "## Main pages", "");
  for (const page of PAGES) lines.push(`- [${page.title}](${base}${page.path}): ${page.note}`);

  lines.push("", "## Articles", "");
  for (const post of BLOG_POSTS) {
    lines.push(`- [${post.title}](${base}${getBlogPostPath(post)}): ${toMetaDescription(post.excerpt, 200)}`);
  }

  lines.push(
    "",
    "## Optional",
    "",
    `- [Sitemap](${base}/sitemap.xml): every public URL`,
    `- [Public API (OpenAPI)](${base}/openapi.json): read-only JSON API for courses, teachers, blog posts, fatwas and the library`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
