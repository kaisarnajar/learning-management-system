import { escapeHtml as e } from "@/utils/html-escape";
import { PDF_COLORS, PDF_THEME_CSS, renderHadith, renderIlluminatedFrame, renderOrnament, renderSignature } from "@/utils/pdf-theme";

/** A4 landscape at 96 dpi. */
const WIDTH = 1123;
const HEIGHT = 794;

export function renderCertificateToHtml(data: {
  studentName: string;
  address: string;
  courseName: string;
  issueDate: string;
  signatureUrl: string;
  sealUrl: string;
  stampUrl?: string;
  academyName: string;
  academyEmail?: string;
  academyPhone?: string;
  certificateNumber: string;
  certificateType?: string; // "APPRECIATION" or "COMPLETION"
  certificateGrade?: number | null; // 0-10
}) {
  const isCompletion = data.certificateType === "COMPLETION";
  const title = isCompletion ? "Certificate of Completion" : "Certificate of Appreciation";
  const gradeText = isCompletion && data.certificateGrade != null ? ` and has obtained a Grade of <b>${e(data.certificateGrade)}/10</b>` : "";

  // The page has a fixed height and no scripts to measure with, so long names and addresses get smaller type.
  const nameSize = data.studentName.length > 60 ? 32 : data.studentName.length > 34 ? 42 : 58;
  const bodySize = data.address.length + data.courseName.length > 150 ? 13.5 : 15.5;

  return `
<style>
  ${PDF_THEME_CSS}
  .cert { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; text-align: center; }
  .cert-watermark { position: absolute; left: 50%; top: 50%; width: 480px; max-width: none; transform: translate(-50%, -50%); opacity: .045; }
  .cert-content { position: absolute; inset: 62px 116px 66px; }
  .cert-title { font-weight: 700; color: #8a6516; font-size: 55px; line-height: 1.1; margin-top: 8px; }
  .cert-body { max-width: 800px; margin: 8px auto 0; line-height: 1.5; }
  .cert-footer { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; align-items: flex-end; text-align: left; font-size: 14px; line-height: 1.45; }
  .cert-footer b { display: block; font-size: 16px; }
</style>
<div class="doc cert">
  ${renderIlluminatedFrame({ width: WIDTH, height: HEIGHT, inset: 34, notch: 46, cornerStars: true })}
  <img class="cert-watermark" src="${e(data.sealUrl)}" alt="" />

  <div class="cert-content">
    <img src="${e(data.sealUrl)}" alt="Logo" style="height: 92px; width: 92px; margin: 0 auto 3px;" />
    <h1 class="doc-name" style="font-size: 35px;">${e(data.academyName)}</h1>
    ${renderHadith("font-size: 28px; margin-bottom: 4px;")}
    ${renderOrnament(210)}
    <h2 class="doc-serif cert-title">${title}</h2>
    <p class="doc-serif" style="font-size: 21px; margin-top: 6px;">This certificate is proudly presented to</p>
    <h3 class="doc-serif" style="font-size: ${nameSize}px; font-weight: 700; line-height: 1.15; color: ${PDF_COLORS.green};">${e(data.studentName)}</h3>

    <div class="cert-body" style="font-size: ${bodySize}px;">
      <p>
        residing at <b>${e(data.address)}</b>, in recognition of their commitment, diligence,
        and outstanding efforts in pursuing Islamic education at ${e(data.academyName)}.
      </p>
      <p style="margin-top: 8px;">
        The student has demonstrated admirable effort, discipline, and enthusiasm throughout
        ${isCompletion ? "the successful completion of the" : "the"} <b>${e(data.courseName)}</b> course${gradeText},
        reflecting excellent character, academic achievement, and devotion to Islamic learning.
      </p>
    </div>

    <div class="cert-footer">
      <div>
        <span class="doc-label">Certificate Number</span>
        <b>${e(data.certificateNumber)}</b>
        <span class="doc-label" style="display: block; margin-top: 8px;">Date of Issuance</span>
        <b>${e(data.issueDate)}</b>
      </div>
      ${renderSignature({
        signatureUrl: data.signatureUrl,
        stampUrl: data.stampUrl || data.sealUrl,
        height: 94,
        captionHtml: "<b>Founder / CEO</b>",
      })}
    </div>
  </div>
</div>
`;
}
