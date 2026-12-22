import { StarRating } from "@/components/reviews/StarRating";
import { SplitSectionTitle } from "@/components/site/SplitSectionTitle";
import { TestimonialQuote } from "@/components/home/TestimonialQuote";
import { WriteReviewLink } from "@/components/home/WriteReviewLink";
import type { HomepageReview } from "@/services/student-reviews";
import { getCachedFeaturedHomepageReviews as getFeaturedHomepageReviews } from "@/services/home-content";

function TestimonialCard({ item }: { item: HomepageReview }) {
  return (
    <li className="min-w-0">
      <article
        className="surface-card flex h-full flex-col p-6 transition-transform duration-200 hover:-translate-y-1"
        data-testid="testimonial-card"
      >
        <StarRating rating={item.rating} />
        <TestimonialQuote item={item} />
        <footer className="mt-6 flex items-center gap-3 border-t border-border pt-5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-solid text-sm font-bold text-white"
            aria-hidden
          >
            {item.initials}
          </div>
          <cite className="min-w-0 not-italic">
            <span className="block truncate text-sm font-semibold text-foreground">{item.name}</span>
            <span className="mt-0.5 block text-xs text-muted">{item.location}</span>
            <span className="mt-1 block text-xs font-semibold text-gold">{item.course}</span>
          </cite>
        </footer>
      </article>
    </li>
  );
}

export async function StudentTestimonials() {
  // No session read here: the only session-dependent piece (the review link)
  // is a client component, so the section can be cached with the page.
  const reviews = await getFeaturedHomepageReviews();

  return (
    <section
      className="pattern-islamic py-14 sm:py-16 lg:py-20"
      aria-labelledby="testimonials-heading"
      data-testid="testimonials-section"
    >
      <div className="page-shell">
        <div className="mx-auto max-w-3xl text-center">
          <p className="section-kicker">Student stories</p>
          <SplitSectionTitle
            muted="What our"
            accent="students say"
            className="mt-3"
          />
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Hear from learners across Jammu &amp; Kashmir and beyond who study Quran, Tajweed, and
            Islamic sciences with us online.
          </p>
          <WriteReviewLink className="btn-gold-solid mt-6 inline-flex min-h-11 items-center justify-center rounded-full px-7 text-sm font-semibold" />
        </div>

        {reviews.length > 0 ? (
          <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {reviews.map((item) => (
              <TestimonialCard key={item.id} item={item} />
            ))}
          </ul>
        ) : (
          <p className="surface-card mx-auto mt-10 max-w-2xl px-6 py-10 text-center text-sm text-muted">
            Be the first to share your experience — your review may appear here after admin approval.
          </p>
        )}
      </div>
    </section>
  );
}