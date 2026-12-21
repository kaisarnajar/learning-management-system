import { escapeHtml as e } from "@/utils/html-escape";

/**
 * Shared look of the issued PDFs: green, gold and cream, Cinzel headings and
 * eight-point stars. The certificate and ID card add the patterned
 * "illuminated" border below; the A4 documents use utils/pdf-a4-layout.ts.
 *
 * Everything is inline CSS and SVG because the PDF page runs without scripts
 * or network access. Fonts are inlined by wrapHtmlForPdf.
 */
export const PDF_COLORS = {
  green: "#0f3d2e",
  gold: "#b58a2f",
  goldLight: "#d9b65c",
  /** Gold dark enough for small text on cream. */
  goldText: "#80671f",
  cream: "#fdf9ee",
} as const;

const C = PDF_COLORS;

/** The hadith printed under the academy name on every document. */
const HADITH_ARABIC = "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ";

export const PDF_THEME_CSS = `
  .doc { box-sizing: border-box; font-family: 'Inter', sans-serif; color: #26291f; line-height: 1.5; font-variant-numeric: lining-nums; overflow-wrap: anywhere; }
  .doc *, .doc *::before { box-sizing: border-box; }
  .doc b { font-weight: 700; }
  .doc-name { font-family: 'Cinzel', serif; font-weight: 700; color: ${C.green}; letter-spacing: .04em; line-height: 1.2; }
  .doc-serif { font-family: 'Cormorant Garamond', serif; }
  .doc-arabic { font-family: 'Scheherazade New', 'Amiri', serif; font-weight: 700; color: ${C.green}; line-height: 1.5; direction: rtl; }
  .doc-label { color: ${C.goldText}; }
  .doc-sign { width: 210px; flex: none; text-align: center; color: #26291f; }
  .doc-sign-marks { position: relative; }
  .doc-sign-marks img { position: absolute; left: 50%; top: 0; height: 100%; width: auto; max-width: none; transform: translateX(-50%); }
  .doc-sign-line { border-top: 1px solid currentColor; margin-top: 4px; padding-top: 5px; }
`;

export function renderHadith(style: string): string {
  return `<div class="doc-arabic" style="${style}">${HADITH_ARABIC}</div>`;
}

/** Stamp with the signature over it, above a line; `captionHtml` must already be escaped. */
export function renderSignature(options: { signatureUrl: string; stampUrl?: string; height: number; captionHtml: string }): string {
  const image = (url: string | undefined, alt: string, style = "") =>
    url ? `<img src="${e(url)}" alt="${alt}" style="${style}" />` : "";
  return `
    <div class="doc-sign">
      <div class="doc-sign-marks" style="height: ${options.height}px;">
        ${image(options.stampUrl, "Official Stamp", "opacity: .9;")}
        ${image(options.signatureUrl, "Authorized Signature")}
      </div>
      <div class="doc-sign-line">${options.captionHtml}</div>
    </div>`;
}

/** Two squares, one turned by 45 degrees: the eight-point star used across the documents. */
function star(half: number): string {
  const square = `x="${-half}" y="${-half}" width="${2 * half}" height="${2 * half}"`;
  return `<rect ${square}/><rect ${square} transform="rotate(45)"/>`;
}

/** Gold rule with a star in the middle. */
export function renderOrnament(lineWidth: number): string {
  const diamond = `<span style="width: 6px; height: 6px; background: ${C.gold}; transform: rotate(45deg);"></span>`;
  const line = (direction: string) =>
    `<span style="width: ${lineWidth}px; height: 1.5px; background: linear-gradient(${direction}, transparent, ${C.gold});"></span>`;
  return `
    <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
      ${line("90deg")}${diamond}
      <svg width="24" height="24" viewBox="-50 -50 100 100"><g fill="${C.green}" stroke="${C.gold}" stroke-width="5">${star(32)}</g></svg>
      ${diamond}${line("270deg")}
    </div>`;
}

/** Rectangle whose corners curve inwards, like the panel of a decorated Quran page. */
function notchedPanel(width: number, height: number, inset: number, radius: number, paint: string): string {
  const right = width - inset;
  const bottom = height - inset;
  const arc = (x: number, y: number) => `A${radius} ${radius} 0 0 0 ${x} ${y}`;
  return `<path ${paint} d="M${inset + radius} ${inset}H${right - radius}${arc(right, inset + radius)}V${bottom - radius}${arc(right - radius, bottom)}H${inset + radius}${arc(inset, bottom - radius)}V${inset + radius}${arc(inset + radius, inset)}Z"/>`;
}

/** Full-page green border with a gold star pattern around a cream panel. */
export function renderIlluminatedFrame(options: { width: number; height: number; inset: number; notch: number; cornerStars?: boolean }): string {
  const { width, height, inset, notch } = options;
  const tile = 44;
  const mid = tile / 2;
  const half = tile * 0.29;
  const reach = half * Math.SQRT2;
  const [near, far] = [mid - half, mid + half];

  const cornerStars = options.cornerStars
    ? [[34, 34], [width - 34, 34], [34, height - 34], [width - 34, height - 34]]
        .map(([x, y]) => `
          <g transform="translate(${x} ${y}) scale(.52)" stroke="${C.goldLight}">
            <g fill="${C.green}" stroke-width="1.6">${star(33)}</g>
            <g fill="none" stroke-width="1.2">${star(22)}</g>
            <circle r="9" fill="${C.goldLight}" stroke="none"/>
          </g>`)
        .join("")
    : "";

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="position: absolute; left: 0; top: 0;">
      <defs>
        <pattern id="doc-stars" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="${C.goldLight}" stroke-opacity=".55" stroke-width="1.2">
            <g transform="translate(${mid} ${mid})">${star(half)}</g>
            <path d="M0 ${mid}H${mid - reach}M${mid + reach} ${mid}H${tile}M${mid} 0V${mid - reach}M${mid} ${mid + reach}V${tile}M0 0L${near} ${near}M${tile} 0L${far} ${near}M0 ${tile}L${near} ${far}M${tile} ${tile}L${far} ${far}"/>
          </g>
        </pattern>
      </defs>
      <rect width="${width}" height="${height}" fill="${C.green}"/>
      <rect width="${width}" height="${height}" fill="url(#doc-stars)"/>
      ${notchedPanel(width, height, inset, notch, `fill="${C.cream}" stroke="${C.goldLight}" stroke-width="5"`)}
      ${notchedPanel(width, height, inset + 9, notch, `fill="none" stroke="${C.green}" stroke-width="2"`)}
      ${notchedPanel(width, height, inset + 14, notch, `fill="none" stroke="${C.gold}" stroke-width="1"`)}
      ${cornerStars}
    </svg>`;
}
