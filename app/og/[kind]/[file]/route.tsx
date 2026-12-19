import { notFound } from "next/navigation";
import { getLearnPage } from "@/content/learn/pages";
import { renderOgImage, type OgImageContent } from "@/utils/og-image";

/**
 * Social preview images: /og/<kind>/<slug>.png. The `.png` suffix keeps these
 * URLs out of the proxy matcher (no auth cookies), so the CDN can cache them.
 */
type RouteContext = { params: Promise<{ kind: string; file: string }> };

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
