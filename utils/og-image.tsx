import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRAND_CONFIG } from "@/config/brand";

/** Open Graph images are 1200 x 630, the size every social network crops to. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

let logoSrcPromise: Promise<string> | null = null;

function loadLogo(): Promise<string> {
  logoSrcPromise ??= readFile(join(process.cwd(), "public/assets/logo.png"), "base64").then(
    (data) => `data:image/png;base64,${data}`,
  );
  return logoSrcPromise;
}

export type OgImageContent = {
  /** Small line above the title, e.g. "Online Course" or "Islamic Q&A". */
  eyebrow?: string;
  title: string;
  /** One short line under the title. */
  subtitle?: string;
};

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/** A branded 1200 x 630 PNG: logo, eyebrow, title and subtitle on the academy green. */
export async function renderOgImage({ eyebrow, title, subtitle }: OgImageContent): Promise<ImageResponse> {
  const logoSrc = await loadLogo();
  const heading = clip(title, 90);
  const titleSize = heading.length > 60 ? 56 : heading.length > 36 ? 66 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: `linear-gradient(135deg, ${BRAND_CONFIG.colors.theme} 0%, #145a43 100%)`,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> only */}
          <img src={logoSrc} width={96} height={96} alt="" style={{ borderRadius: 48, background: "#ffffff" }} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{BRAND_CONFIG.name}</div>
            <div style={{ fontSize: 24, color: "#95d3ba" }}>Online Quran & Islamic Education</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {eyebrow ? (
            <div style={{ fontSize: 26, color: "#e8c66a", textTransform: "uppercase", letterSpacing: 2 }}>
              {clip(eyebrow, 40)}
            </div>
          ) : null}
          <div style={{ fontSize: titleSize, fontWeight: 700, lineHeight: 1.1 }}>{heading}</div>
          {subtitle ? <div style={{ fontSize: 30, color: "#d9efe6" }}>{clip(subtitle, 110)}</div> : null}
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#95d3ba" }}>
          {BRAND_CONFIG.websiteUrl.replace(/^https?:\/\//, "")}
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
