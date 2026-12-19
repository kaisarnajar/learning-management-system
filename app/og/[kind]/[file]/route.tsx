import { notFound } from "next/navigation";
import { getLearnPage } from "@/content/learn/pages";
import { getCourseForViewer } from "@/services/courses";
import { getAnsweredFatwaById } from "@/services/fatwa";
import { getPublishedTeacherById } from "@/services/teachers";
import { getFeeFrequencySuffix } from "@/services/fee-frequency";
import { renderOgImage, type OgImageContent } from "@/utils/og-image";

/**
 * Social preview images: /og/<kind>/<slug>.png. The `.png` suffix keeps these
 * URLs out of the proxy matcher (no auth cookies), so the CDN can cache them.
 */
type RouteContext = { params: Promise<{ kind: string; file: string }> };

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

const SITE_IMAGES: Record<string, OgImageContent> = {
  default: {
    eyebrow: "Live classes on Google Meet",
    title: "Online Quran Classes with Qualified Teachers",
    subtitle: "Quran, Tajweed, Hifz, Arabic and Islamic studies for kids and adults",
  },
};

async function contentFor(kind: string, slug: string): Promise<OgImageContent | null> {
  switch (kind) {
    case "site":
      return SITE_IMAGES[slug] ?? null;
    case "course": {
      const course = await getCourseForViewer(slug);
      if (!course) return null;
      const fee = course.monthlyFeeInrPaise > 0 ? ` · ₹${Math.round(course.monthlyFeeInrPaise / 100)} ${getFeeFrequencySuffix(course.feeFrequency)}` : "";
      return {
        eyebrow: `Online ${course.category} course`,
        title: course.title,
        subtitle: `${course.level} · ${course.duration} · Starts ${course.startDate}${fee}`,
      };
    }
    case "teacher": {
      const teacher = await getPublishedTeacherById(slug);
      return teacher ? { eyebrow: "Teacher", title: teacher.name, subtitle: teacher.specialization } : null;
    }
    case "fatwa": {
      const fatwa = await getAnsweredFatwaById(slug);
      if (!fatwa) return null;
      // The image renderer cannot shape Arabic-script (Urdu, Arabic) text; such titles get a generic one.
      const title = ARABIC_SCRIPT.test(fatwa.title) ? "A question answered by our scholars" : fatwa.title;
      return { eyebrow: "Islamic Q&A · Fatwa", title, subtitle: ARABIC_SCRIPT.test(fatwa.category) ? undefined : fatwa.category };
    }
    case "learn": {
      const page = getLearnPage(slug);
      return page ? { eyebrow: "Live online classes", title: page.heading, subtitle: "Small groups or one-to-one · English, Urdu, Kashmiri" } : null;
    }
    default:
      return null;
  }
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { kind, file } = await params;
  if (!file.endsWith(".png")) notFound();
  const content = await contentFor(kind, decodeURIComponent(file.slice(0, -".png".length)));
  if (!content) notFound();
  return renderOgImage(content);
}
