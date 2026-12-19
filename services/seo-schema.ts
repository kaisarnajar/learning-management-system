import { BRAND_CONFIG } from "@/config/brand";
import { getBlogExcerpt, stripHtml } from "@/utils/html";

/**
 * Course Schema generator
 */
export interface CourseSchemaParams {
  id: string;
  title: string;
  description: string;
  category?: string;
  level?: string;
  duration?: string;
  priceInrPaise?: number;
  monthlyFeeInrPaise?: number;
  /** FeeFrequency of the recurring fee; MONTHLY when absent. */
  feeFrequency?: string | null;
  /** CourseStatus; decides the offer's availability. */
  status?: string;
  imageUrl?: string;
  teacherName?: string;
  teacherId?: string;
}

const RECURRING_FEE_DURATION: Record<string, { value: number; unit: string } | undefined> = {
  MONTHLY: { value: 1, unit: "MON" },
  EVERY_3_MONTHS: { value: 3, unit: "MON" },
  EVERY_6_MONTHS: { value: 6, unit: "MON" },
  YEARLY: { value: 1, unit: "ANN" },
};

/** "6 months", "1 Year", "12 weeks" → an ISO 8601 duration (P6M, P1Y, P12W); null otherwise. */
export function toIsoDuration(duration?: string | null): string | null {
  const match = duration?.trim().match(/^(\d+)\s*(day|week|month|year)s?$/i);
  if (!match) return null;
  const unit = { day: "D", week: "W", month: "M", year: "Y" }[match[2].toLowerCase() as "day" | "week" | "month" | "year"];
  return `P${match[1]}${unit}`;
}

function courseAvailability(status?: string): string {
  if (status === "COMING_SOON") return "https://schema.org/PreOrder";
  if (status === "PUBLISHED" || status === "ONGOING" || !status) return "https://schema.org/InStock";
  return "https://schema.org/Discontinued";
}

/** Plain text from a course description written as loose Markdown. */
export function plainTextFromMarkdown(text: string): string {
  return text
    .replace(/^\s*-{3,}\s*$/gm, " ")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/[*_`>]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** A meta description: plain text cut on a word boundary, at most `max` characters. */
export function toMetaDescription(text: string, max = 158): string {
  const plain = plainTextFromMarkdown(text);
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, "")}…`;
}

export function getCourseSchema(course: CourseSchemaParams) {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const courseUrl = `${baseUrl}/courses/${course.id}`;
  const enrollmentFee = (course.priceInrPaise ?? 0) / 100;
  const recurringFee = (course.monthlyFeeInrPaise ?? 0) / 100;
  const frequency = course.feeFrequency ?? "MONTHLY";
  const recurring = RECURRING_FEE_DURATION[frequency];
  const availability = courseAvailability(course.status);

  const offers: Record<string, unknown>[] = [];
  if (recurringFee > 0) {
    offers.push({
      "@type": "Offer",
      category: "Paid",
      name: frequency === "ONE_TIME" ? "Course fee" : "Tuition fee",
      price: recurringFee.toString(),
      priceCurrency: "INR",
      url: courseUrl,
      availability,
      ...(recurring
        ? {
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: recurringFee.toString(),
              priceCurrency: "INR",
              referenceQuantity: { "@type": "QuantitativeValue", value: recurring.value, unitCode: recurring.unit },
            },
          }
        : {}),
    });
  }
  if (enrollmentFee > 0) {
    offers.push({
      "@type": "Offer",
      category: "Paid",
      name: "Enrollment fee",
      price: enrollmentFee.toString(),
      priceCurrency: "INR",
      url: courseUrl,
      availability,
    });
  }
  if (!offers.length) {
    offers.push({ "@type": "Offer", category: "Free", price: "0", priceCurrency: "INR", url: courseUrl, availability });
  }

  const instructor = course.teacherName
    ? {
        "@type": "Person",
        name: course.teacherName,
        ...(course.teacherId ? { url: `${baseUrl}/teachers/${course.teacherId}` } : {}),
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: toMetaDescription(course.description, 300),
    provider: {
      "@type": "EducationalOrganization",
      "@id": `${baseUrl}/#organization`,
      name: BRAND_CONFIG.name,
      sameAs: baseUrl,
    },
    url: courseUrl,
    courseCode: course.id,
    educationalLevel: course.level || "All Levels",
    about: course.category || "Islamic Studies",
    inLanguage: BRAND_CONFIG.teachingLanguages,
    ...(toIsoDuration(course.duration) && { timeRequired: toIsoDuration(course.duration) }),
    ...(course.imageUrl && { image: course.imageUrl }),
    ...(instructor && { instructor }),
    educationalCredentialAwarded: "Certificate of completion",
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      location: { "@type": "VirtualLocation", name: "Google Meet" },
      inLanguage: BRAND_CONFIG.teachingLanguages,
      ...(instructor && { instructor }),
    },
    offers: offers.length === 1 ? offers[0] : offers,
  };
}

/**
 * Blog Posting / Article Schema generator
 */
export interface BlogPostingSchemaParams {
  /** The post's public path, from getBlogPostPath(). */
  path: string;
  title: string;
  excerpt?: string | null;
  body: string;
  authorName?: string;
  /** The author's teacher profile id; the author is then a Person with a profile URL. */
  authorTeacherId?: string;
  createdAt: Date | string;
  updatedAt?: Date | string;
  imageUrl?: string;
}

/** A teacher author is a Person with a profile; the academy or its editorial team is the Organization. */
function blogAuthor(post: BlogPostingSchemaParams, baseUrl: string) {
  const name = post.authorName || BRAND_CONFIG.name;
  if (post.authorTeacherId) {
    return { "@type": "Person", name, url: `${baseUrl}/teachers/${post.authorTeacherId}` };
  }
  if (name.startsWith(BRAND_CONFIG.name)) {
    return { "@type": "Organization", "@id": `${baseUrl}/#organization`, name, url: baseUrl };
  }
  return { "@type": "Person", name };
}

export function getBlogPostingSchema(post: BlogPostingSchemaParams) {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const postUrl = `${baseUrl}${post.path}`;
  const publishDate = new Date(post.createdAt).toISOString();
  const modifiedDate = post.updatedAt ? new Date(post.updatedAt).toISOString() : publishDate;
  const description = getBlogExcerpt(post, 160);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: description,
    url: postUrl,
    datePublished: publishDate,
    dateModified: modifiedDate,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": postUrl,
    },
    author: blogAuthor(post, baseUrl),
    publisher: {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: BRAND_CONFIG.name,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}${BRAND_CONFIG.assets.logoUrl}`,
      },
    },
    ...(post.imageUrl && { image: absoluteUrl(post.imageUrl) }),
  };
}

/**
 * Book / Product Schema generator
 */
export interface BookSchemaParams {
  id: string;
  title: string;
  author: string;
  description: string;
  priceInrPaise: number;
  status?: string;
  imagePath?: string | null;
}

export function getBookSchema(book: BookSchemaParams) {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const bookUrl = `${baseUrl}/bookstore/${book.id}`;
  const price = (book.priceInrPaise || 0) / 100;
  const inStock = book.status !== "OUT_OF_STOCK";

  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: {
      "@type": "Person",
      name: book.author,
    },
    description: book.description,
    url: bookUrl,
    ...(book.imagePath && {
      image: book.imagePath.startsWith("http") ? book.imagePath : `${baseUrl}${book.imagePath}`,
    }),
    offers: {
      "@type": "Offer",
      price: price.toString(),
      priceCurrency: "INR",
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: bookUrl,
    },
  };
}

/**
 * QAPage for a fatwa: one question with one accepted answer from the academy.
 * (FAQPage is for questions the site itself writes; a submitted question is a QAPage.)
 */
export interface FatwaSchemaParams {
  id: string;
  title: string;
  question: string;
  answer: string;
  category?: string;
  askedAt?: Date | string | null;
  answeredAt?: Date | string | null;
}

export function getFatwaSchema(fatwa: FatwaSchemaParams) {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
  const fatwaUrl = `${baseUrl}/fatwa/${fatwa.id}`;
  const organization = { "@type": "Organization", "@id": `${baseUrl}/#organization`, name: BRAND_CONFIG.name, url: baseUrl };
  const askedAt = fatwa.askedAt ? new Date(fatwa.askedAt).toISOString() : undefined;
  const answeredAt = fatwa.answeredAt ? new Date(fatwa.answeredAt).toISOString() : askedAt;

  return {
    "@context": "https://schema.org",
    "@type": "QAPage",
    url: fatwaUrl,
    ...(fatwa.category ? { about: fatwa.category } : {}),
    mainEntity: {
      "@type": "Question",
      name: stripHtml(fatwa.title).slice(0, 300),
      text: stripHtml(fatwa.question).slice(0, 2000),
      answerCount: 1,
      ...(askedAt ? { datePublished: askedAt } : {}),
      author: { "@type": "Person", name: "A questioner" },
      acceptedAnswer: {
        "@type": "Answer",
        text: stripHtml(fatwa.answer).slice(0, 5000),
        url: `${fatwaUrl}#answer`,
        upvoteCount: 0,
        ...(answeredAt ? { datePublished: answeredAt } : {}),
        author: organization,
      },
    },
  };
}

/**
 * BreadcrumbList Schema generator
 */
export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function getBreadcrumbSchema(items: BreadcrumbItem[]) {
  const baseUrl = BRAND_CONFIG.websiteUrl.replace(/\/$/, "");

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${baseUrl}${item.url.startsWith("/") ? "" : "/"}${item.url}`,
    })),
  };
}

function siteUrl(): string {
  return BRAND_CONFIG.websiteUrl.replace(/\/$/, "");
}

/** Absolute URL for a site path (or an absolute URL unchanged). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** The academy's social profiles that are actually configured (for `sameAs`). */
export function getSameAsProfiles(): string[] {
  return Object.values(BRAND_CONFIG.social).filter((url): url is string => Boolean(url && /^https?:\/\//.test(url)));
}

export function getPostalAddressSchema() {
  return { "@type": "PostalAddress", ...BRAND_CONFIG.postalAddress };
}

/**
 * EducationalOrganization for the home page: who the academy is, where it is
 * and how to reach it. Search engines and AI tools use it to identify the brand.
 */
export function getOrganizationSchema() {
  const url = siteUrl();
  const sameAs = getSameAsProfiles();
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${url}/#organization`,
    name: BRAND_CONFIG.name,
    alternateName: [BRAND_CONFIG.shortName, BRAND_CONFIG.arabicName].filter(Boolean),
    url,
    logo: absoluteUrl(BRAND_CONFIG.assets.logoUrl),
    image: absoluteUrl(BRAND_CONFIG.seo.openGraphImage),
    description: BRAND_CONFIG.seo.defaultDescription,
    foundingDate: String(BRAND_CONFIG.foundingYear),
    email: BRAND_CONFIG.contact.email,
    telephone: BRAND_CONFIG.contact.phone,
    address: getPostalAddressSchema(),
    areaServed: "Worldwide",
    knowsLanguage: BRAND_CONFIG.teachingLanguages,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "admissions",
      email: BRAND_CONFIG.contact.email,
      telephone: BRAND_CONFIG.contact.phone,
      availableLanguage: BRAND_CONFIG.teachingLanguages,
    },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function getWebSiteSchema() {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${url}/#website`,
    name: BRAND_CONFIG.name,
    alternateName: BRAND_CONFIG.shortName,
    url,
    inLanguage: "en",
    publisher: { "@id": `${url}/#organization` },
  };
}

export interface TeacherSchemaParams {
  id: string;
  name: string;
  specialization: string;
  bio?: string | null;
  imageUrl?: string | null;
}

/** Person markup for a public teacher profile, tied to the academy. */
export function getTeacherSchema(teacher: TeacherSchemaParams) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${url}/teachers/${teacher.id}#person`,
    name: teacher.name,
    url: `${url}/teachers/${teacher.id}`,
    jobTitle: teacher.specialization,
    ...(teacher.bio ? { description: toMetaDescription(teacher.bio, 300) } : {}),
    ...(teacher.imageUrl ? { image: absoluteUrl(teacher.imageUrl) } : {}),
    worksFor: { "@id": `${url}/#organization`, "@type": "EducationalOrganization", name: BRAND_CONFIG.name },
  };
}

/** FAQPage markup for questions the site itself answers (/faq, /learn pages). */
export function getFaqPageSchema(faqs: { question: string; answer: string }[], path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: absoluteUrl(path),
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** LocalBusiness markup (an educational business in Tangmarg, Kashmir) for local searches. */
export function getLocalBusinessSchema(path: string) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    "@id": `${url}/#localbusiness`,
    name: BRAND_CONFIG.name,
    url: absoluteUrl(path),
    image: absoluteUrl(BRAND_CONFIG.seo.openGraphImage),
    logo: absoluteUrl(BRAND_CONFIG.assets.logoUrl),
    telephone: BRAND_CONFIG.contact.phone,
    email: BRAND_CONFIG.contact.email,
    address: getPostalAddressSchema(),
    areaServed: ["Jammu and Kashmir", "India", "Worldwide"],
    priceRange: "₹₹",
    parentOrganization: { "@id": `${url}/#organization` },
  };
}
