import type { Teacher } from "@prisma/client";
import { BRAND_CONFIG } from "@/config/brand";
import { formatEnrollmentFeeLabel, getCoursePricingFromCourse } from "@/services/course-pricing";
import { getFeeFrequencySuffix } from "@/services/fee-frequency";

type CourseKeyFactsProps = {
  course: {
    startDate: string;
    duration: string;
    level: string;
    priceInrPaise: number;
    monthlyFeeInrPaise: number;
    feeFrequency?: string | null;
    teacher: Pick<Teacher, "name"> | null;
  };
};

/**
 * The facts a parent checks first, in one scannable list. Search engines and
 * AI assistants also quote this block, so every value is plain text.
 */
export function CourseKeyFacts({ course }: CourseKeyFactsProps) {
  const { monthlyFeeInr } = getCoursePricingFromCourse(course);
  const facts: { label: string; value: string }[] = [
    { label: "Starts", value: course.startDate },
    { label: "Duration", value: course.duration },
    { label: "Level", value: course.level },
    { label: "Fee", value: `₹${monthlyFeeInr} ${getFeeFrequencySuffix(course.feeFrequency)}` },
    { label: "Enrollment fee", value: formatEnrollmentFeeLabel(course) },
    { label: "Class format", value: "Live online classes on Google Meet" },
    { label: "Class size", value: "Small groups; one-to-one available" },
    { label: "Languages", value: BRAND_CONFIG.teachingLanguages.join(", ") },
    { label: "Certificate", value: "Yes, on completion" },
    { label: "Teacher", value: course.teacher?.name ?? "To be announced" },
  ];

  return (
    <section aria-labelledby="course-key-facts" className="mt-8 rounded-lg border border-border bg-background/40 p-4">
      <h2 id="course-key-facts" className="text-lg font-semibold text-foreground">
        Key facts
      </h2>
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.label} className="flex gap-2">
            <dt className="min-w-28 font-medium text-foreground">{fact.label}</dt>
            <dd className="text-muted">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
