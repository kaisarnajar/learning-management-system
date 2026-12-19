import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogMarkdown } from "@/components/blog/BlogMarkdown";
import { CourseCard } from "@/components/CourseCard";
import { PageHero } from "@/components/shared/PageHero";
import { JsonLd } from "@/components/site/JsonLd";
import { BRAND_CONFIG } from "@/config/brand";
import { LEARN_PAGES, getLearnPage } from "@/content/learn/pages";
import { listPublicCoursesInCategories } from "@/services/courses";
import { getBreadcrumbSchema, getFaqPageSchema, getLocalBusinessSchema } from "@/services/seo-schema";

type PageProps = { params: Promise<{ slug: string }> };

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return LEARN_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = getLearnPage((await params).slug);
  if (!page) return { title: "Page not found" };
  const path = `/learn/${page.slug}`;
  const image = `/og/learn/${page.slug}.png`;
  return {
    title: page.metaTitle,
    description: page.description,
    alternates: { canonical: path },
    openGraph: {
      title: `${page.metaTitle} | ${BRAND_CONFIG.name}`,
      description: page.description,
      url: path,
      siteName: BRAND_CONFIG.name,
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: page.heading }],
    },
    twitter: { card: "summary_large_image", title: page.metaTitle, description: page.description, images: [image] },
  };
}

async function loadCourses(categories: string[]) {
  try {
    return await listPublicCoursesInCategories(categories, 6);
  } catch {
    // The page still answers the question without the live list.
    return [];
  }
}

export default async function LearnPage({ params }: PageProps) {
  const page = getLearnPage((await params).slug);
  if (!page) notFound();
  const path = `/learn/${page.slug}`;
  const courses = await loadCourses(page.courseCategories);
  const related = page.related.map(getLearnPage).filter((p) => p !== undefined);

  const schemas: Record<string, unknown>[] = [
    getBreadcrumbSchema([
      { name: "Home", url: "/" },
      { name: "Learn", url: "/learn" },
      { name: page.label, url: path },
    ]),
    getFaqPageSchema(page.faqs, path),
  ];
  if (page.localBusiness) schemas.push(getLocalBusinessSchema(path));

  return (
    <>
      <JsonLd data={schemas} />
      <PageHero title={page.heading} description={page.intro} />

      <section className="bg-surface py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/" className="hover:underline">Home</Link> /{" "}
            <Link href="/learn" className="hover:underline">Learn</Link> / <span>{page.label}</span>
          </nav>

          {page.sections.map((section) => (
            <section key={section.heading} className="mt-10">
              <h2 className="font-serif text-2xl font-semibold text-foreground">{section.heading}</h2>
              <BlogMarkdown markdown={section.body} />
            </section>
          ))}
        </div>

        {courses.length > 0 && (
          <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center font-serif text-2xl font-semibold text-foreground">Courses open now</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
            <p className="mt-8 text-center">
              <Link href="/courses" className="font-medium text-gold hover:underline">
                See all courses →
              </Link>
            </p>
          </div>
        )}

        <div className="mx-auto mt-14 max-w-3xl px-4 sm:px-6">
          <h2 className="font-serif text-2xl font-semibold text-foreground">Frequently asked questions</h2>
          <div className="mt-6 space-y-3">
            {page.faqs.map((faq) => (
              <details key={faq.question} className="card-elevated group rounded-lg p-4" open>
                <summary className="cursor-pointer font-semibold text-foreground">
                  <h3 className="inline">{faq.question}</h3>
                </summary>
                <p className="mt-2 leading-relaxed text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>

          <div className="mt-12 rounded-xl border border-border bg-accent-muted/30 p-6 text-center">
            <h2 className="font-serif text-xl font-semibold text-foreground">Ready to start?</h2>
            <p className="mt-2 text-muted">Pick a course, or message us on WhatsApp and we will help you choose.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <Link href="/courses" className="rounded bg-brand-gold-alt px-6 py-2.5 text-sm font-semibold text-brand-gold-dark-text hover:bg-brand-gold-light">
                Browse courses
              </Link>
              <Link href="/contact" className="rounded border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-surface">
                Contact us
              </Link>
            </div>
          </div>

          {related.length > 0 && (
            <nav aria-label="Related subjects" className="mt-12">
              <h2 className="font-serif text-xl font-semibold text-foreground">Related subjects</h2>
              <ul className="mt-3 flex flex-wrap gap-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/learn/${item.slug}`} className="inline-block rounded-full border border-border px-4 py-1.5 text-sm text-foreground hover:border-gold/50">
                      {item.heading}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
