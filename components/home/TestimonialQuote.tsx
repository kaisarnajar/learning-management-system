"use client";

import { useEffect, useRef, useState } from "react";
import { StarRating } from "@/components/reviews/StarRating";
import { useDialog } from "@/components/shared/useDialog";
import type { HomepageReview } from "@/services/student-reviews";

/**
 * Review text clamped to a fixed number of lines so homepage cards share one height.
 * "Read more" appears only when the text is actually cut off and opens the full review in a dialog.
 */
export function TestimonialQuote({ item }: { item: HomepageReview }) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isClamped, setIsClamped] = useState(false);
  const { dialogRef, isOpen, open, close } = useDialog();

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const measure = () => setIsClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) close();
  };

  return (
    <>
      <blockquote className="mt-4 flex flex-1 flex-col items-start text-left text-sm leading-relaxed text-foreground">
        <p ref={textRef} className="line-clamp-5">
          <span className="text-gold" aria-hidden>
            &ldquo;
          </span>
          {item.quote}
          <span className="text-gold" aria-hidden>
            &rdquo;
          </span>
        </p>
        {isClamped ? (
          <button
            type="button"
            onClick={() => open()}
            className="mt-2 inline-flex min-h-11 items-center text-xs font-semibold text-primary transition-colors hover:text-primary-light"
          >
            Read more
          </button>
        ) : null}
      </blockquote>

      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        aria-label={`Review by ${item.name}`}
        className="backdrop:bg-black/50 backdrop:backdrop-blur-sm fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-2xl p-6 md:p-8 bg-surface rounded-xl shadow-xl border border-border open:animate-in open:fade-in-90 open:zoom-in-95 m-0 overflow-y-auto max-h-[85vh] text-left"
      >
        {/* Filled only while open, so the review text is not in the page twice (search engines read both). */}
        {isOpen ? (
        <>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal text-sm font-bold text-white"
              aria-hidden
            >
              {item.initials}
            </div>
            <div>
              <h2 className="font-semibold text-foreground break-words">{item.name}</h2>
              <p className="text-xs text-muted">{item.location}</p>
              <p className="text-xs font-medium text-gold">{item.course}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => close()}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-accent-muted hover:text-foreground"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <StarRating rating={item.rating} className="mt-5" />
        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-foreground md:text-base">
          <span className="text-gold" aria-hidden>
            &ldquo;
          </span>
          {item.quote}
          <span className="text-gold" aria-hidden>
            &rdquo;
          </span>
        </p>
        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={() => close()}
            className="min-h-11 rounded-lg bg-surface-muted px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent-muted"
          >
            Close
          </button>
        </div>
        </>
        ) : null}
      </dialog>
    </>
  );
}
