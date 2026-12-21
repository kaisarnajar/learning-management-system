import { escapeHtml as e } from "@/utils/html-escape";
import { PDF_COLORS, PDF_THEME_CSS, renderHadith, renderSignature } from "@/utils/pdf-theme";

/**
 * The slim green and gold frame shared by the receipt, grade card and
 * attendance card.
 *
 * It is one flowing document that Chromium paginates itself (JavaScript is
 * off in the PDF renderer, so nothing can be measured). Every page gets the
 * frame and watermark (position: fixed repeats on each printed page) and the
 * academy header (the layout table's <thead> repeats). On a short document
 * the signature sits at the foot of the page; on a long one it follows the
 * content, together with the summary, and is never split.
 */

const C = PDF_COLORS;

const A4_CSS = `
  ${PDF_THEME_CSS}
  @page { size: A4; margin: 10mm; }
  .card-frame {
    position: fixed;
    inset: 0;
    z-index: 0;
    background: ${C.cream};
    border: 7px solid ${C.green};
  }
  .card-frame::before { content: ""; position: absolute; inset: 5px; border: 3px solid ${C.goldLight}; outline: 1px solid ${C.green}; outline-offset: -8px; }
  .card-corner { position: absolute; width: 58px; height: 58px; }
  .card-watermark { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; opacity: .045; z-index: 0; }
  .card-watermark img { width: 440px; }
  .card-layout { position: relative; z-index: 1; width: 100%; border-collapse: collapse; font-size: 14px; }
  .card-layout > thead { display: table-header-group; }
  .card-layout > tfoot { display: table-footer-group; }
  .card-layout > * > tr > td { padding: 0 34px; }
  .card-edge { height: 32px; }
  .card-edge-bottom { height: 50px; }
  .card-keep-together { break-inside: avoid; page-break-inside: avoid; }
  .card-body { display: flex; flex-direction: column; min-height: 765px; }
  .card-end { flex: 1; display: flex; flex-direction: column; }
  .card-head { display: flex; justify-content: space-between; align-items: center; padding: 0 16px; }
  .card-contact { display: flex; justify-content: space-between; gap: 12px; border-top: 3px solid ${C.green}; border-bottom: 1px solid ${C.gold}; padding: 7px 2px; margin: 12px 0 16px; font-size: 11px; }
  .card-title { font-size: 25px; text-align: center; margin-bottom: 16px; }
  .card-facts { width: 100%; border-collapse: collapse; border-top: 1.5px solid ${C.gold}; margin-bottom: 18px; font-size: 13.5px; }
  .card-facts td { padding: 7px 8px; border-bottom: 1px solid #e6dbbd; vertical-align: top; font-weight: 600; width: 31%; }
  .card-facts td.doc-label { font-weight: 400; width: 19%; white-space: nowrap; }
  .card-table { width: 100%; border-collapse: collapse; background: #fffefa; border: 1.5px solid ${C.green}; }
  .card-table > thead { display: table-header-group; }
  .card-table tr { break-inside: avoid; page-break-inside: avoid; }
  .card-table th { background: ${C.green}; color: #fff; font-size: 13px; font-weight: 600; text-align: left; padding: 9px 14px; }
  .card-table td { padding: 10px 14px; border-bottom: 1px solid #e6dbbd; }
  .card-table .num { text-align: right; font-variant-numeric: lining-nums tabular-nums; }
  .card-empty { text-align: center; color: #6b6450; padding: 24px 14px !important; }
  .card-totals { display: flex; margin-top: 18px; border: 1.5px solid ${C.gold}; background: #fffefa; text-align: center; font-size: 13px; }
  .card-totals > div { flex: 1; padding: 10px 4px; border-left: 1px solid #e6dbbd; }
  .card-totals > div:first-child { border-left: 0; }
  .card-totals b { display: block; font-family: 'Cormorant Garamond', serif; font-size: 31px; line-height: 1.1; color: ${C.green}; }
  .card-totals > div:last-child { background: ${C.green}; color: #fff; }
  .card-totals > div:last-child b { color: ${C.goldLight}; }
  .card-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 28px; margin-top: auto; padding: 12px 24px 0; }
  .card-foot .doc-sign-line { font-size: 12px; line-height: 1.4; }
`;

/** Quarter medallion for the top-left corner; the other corners mirror it. */
const CORNER_SVG = `
  <path d="M0 0H100A100 100 0 0 1 0 100Z" fill="${C.green}"/>
  <g fill="none" stroke="${C.goldLight}">
    <path d="M92 0A92 92 0 0 1 0 92" stroke-width="2"/>
    <g stroke-width="1.6">
      <path d="M46 0V46H0M65 0L0 65M30 0V30H0M42.4 0L0 42.4"/>
    </g>
  </g>
  <path d="M0 0H13A13 13 0 0 1 0 13Z" fill="${C.goldLight}"/>`;

const CORNERS = [
  "left: -7px; top: -7px;",
  "right: -7px; top: -7px; transform: scaleX(-1);",
  "left: -7px; bottom: -7px; transform: scaleY(-1);",
  "right: -7px; bottom: -7px; transform: scale(-1);",
]
  .map((style) => `<svg class="card-corner" viewBox="0 0 100 100" style="${style}">${CORNER_SVG}</svg>`)
  .join("");

/** `wide` gives the value the whole row, for text that can be long. */
type PdfFact = { label: string; value: string; wide?: boolean };

/** Label/value pairs in two columns, filled row by row. Escapes both. */
export function renderFacts(facts: PdfFact[]): string {
  const cells = (fact: PdfFact, span = 1) => `<td class="doc-label">${e(fact.label)}</td><td colspan="${span}">${e(fact.value)}</td>`;
  const rows: string[] = [];
  for (let i = 0; i < facts.length; ) {
    const [left, right] = [facts[i], facts[i + 1]];
    const paired = !left.wide && right && !right.wide;
    rows.push(`<tr>${paired ? cells(left) + cells(right) : cells(left, 3)}</tr>`);
    i += paired ? 2 : 1;
  }
  return `<table class="card-facts card-keep-together"><tbody>${rows.join("")}</tbody></table>`;
}

/** Row of summary figures; the last one is highlighted. Escapes both. */
export function renderTotals(totals: Array<{ label: string; value: string | number }>): string {
  return `<div class="card-totals">${totals
    .map((total) => `<div><b>${e(total.value)}</b>${e(total.label)}</div>`)
    .join("")}</div>`;
}

export function renderA4Document(options: {
  title: string;
  academy: { name: string; address: string; phone: string; email: string; website: string; logoUrl: string };
  authority: { name: string; designation: string; signatureUrl: string; stampUrl?: string };
  /** Markup with every value already escaped. */
  bodyHtml: string;
  /** Totals; kept on the same page as the signature. Also already escaped. */
  summaryHtml: string;
  noteHtml: string;
  extraCss?: string;
}): string {
  const { academy, authority } = options;
  return `
<style>
  ${A4_CSS}
  ${options.extraCss ?? ""}
</style>

<!-- Frame and watermark: repeated on every page -->
<div class="doc card-frame">${CORNERS}</div>
<div class="card-watermark"><img src="${e(academy.logoUrl)}" alt="" /></div>

<table class="doc card-layout">
  <thead>
    <tr><td>
      <div class="card-edge"></div>
      <div class="card-head">
        <img src="${e(academy.logoUrl)}" alt="${e(academy.name)} Logo" style="width: 104px; height: 104px;" />
        <div style="text-align: right;">
          <h1 class="doc-name" style="font-size: 31px;">${e(academy.name)}</h1>
          ${renderHadith("font-size: 27px;")}
        </div>
      </div>
      <div class="card-contact">
        <span>${e(academy.address)}</span>
        <span>${e(academy.phone)}</span>
        <span>${e(academy.email)}</span>
        <span>${e(academy.website)}</span>
      </div>
    </td></tr>
  </thead>

  <tfoot>
    <tr><td><div class="card-edge-bottom"></div></td></tr>
  </tfoot>

  <tbody>
    <tr><td>
      <div class="card-body">
        <h2 class="doc-name card-title">${e(options.title)}</h2>
        ${options.bodyHtml}
        <div class="card-end card-keep-together">
          ${options.summaryHtml}
          <div class="card-foot">
            <div style="font-size: 11px; line-height: 1.45; color: #55503f;">${options.noteHtml}</div>
            ${renderSignature({
              signatureUrl: authority.signatureUrl,
              stampUrl: authority.stampUrl,
              height: 82,
              captionHtml: `<b>${e(authority.name)}</b><br/>${e(authority.designation)}`,
            })}
          </div>
        </div>
      </div>
    </td></tr>
  </tbody>
</table>
`;
}
