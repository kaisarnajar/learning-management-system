import { resolveUserRole } from "@/services/teacher-auth";
import { generatePdfFromHtml, loadStandardPdfAssets, loadProfilePictureAsBase64, wrapHtmlForPdf } from "@/services/pdf-generator";
import { BRAND_CONFIG } from "@/config/brand";
import type { Gender } from "@prisma/client";
import { escapeHtml as e } from "@/utils/html-escape";
import { PDF_COLORS, PDF_THEME_CSS, renderHadith, renderIlluminatedFrame, renderSignature } from "@/utils/pdf-theme";

/** CR80 card proportions; matches the page size in generateIdCardPdf. */
const WIDTH = 1011;
const HEIGHT = 638;

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

function getCardTitle(role: string | undefined): string {
  if (!role || role === "USER") return "Student Card";
  const name = role.toUpperCase() === "DEVELOPER" ? "ADMIN" : role;
  return `${name.charAt(0).toUpperCase()}${name.slice(1).toLowerCase()} Card`;
}

export function renderIdCardToHtml(data: {
  studentName: string;
  fathersName: string;
  residence: string;
  email: string;
  phone: string;
  dob: string;
  registrationNo: string;
  profilePicUrl?: string;
  logoUrl: string;
  signatureUrl: string;
  stampUrl: string;
  role?: string;
}) {
  const photo = data.profilePicUrl
    ? `<img src="${e(data.profilePicUrl)}" alt="Profile" />`
    : `<span class="doc-serif">${e(getInitials(data.studentName))}</span>`;

  // The card has a fixed height and no scripts to measure with, so long values get smaller type.
  const row = (label: string, value: string) => {
    const size = value.length > 90 ? 14.5 : value.length > 42 ? 15 : value.length > 34 ? 17.5 : 21;
    return `<tr><td class="doc-label">${label}</td><td style="font-size: ${size}px;">${e(value)}</td></tr>`;
  };

  return `
<style>
  ${PDF_THEME_CSS}
  .id-card { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; border-radius: 28px; }
  .id-content { position: absolute; inset: 54px 58px 44px; display: flex; gap: 40px; }
  .id-photo { width: 226px; height: 284px; overflow: hidden; border: 5px solid ${PDF_COLORS.gold}; border-radius: 113px 113px 0 0; background: #fff; display: flex; align-items: center; justify-content: center; }
  .id-photo img { width: 100%; height: 100%; object-fit: cover; }
  .id-photo span { font-size: 90px; font-weight: 700; color: ${PDF_COLORS.green}; }
  .id-role { background: ${PDF_COLORS.green}; border: 2px solid ${PDF_COLORS.gold}; border-top: 0; color: #fff; text-align: center; font-size: 21px; font-weight: 700; padding: 6px; }
  .id-number { display: flex; justify-content: space-between; align-items: center; background: ${PDF_COLORS.green}; border: 2px solid ${PDF_COLORS.gold}; color: #fff; font-size: 21px; padding: 8px 22px; margin: 14px 0 8px; }
  .id-number b { color: ${PDF_COLORS.goldLight}; font-size: 25px; }
  .id-details { width: 100%; border-collapse: collapse; }
  .id-details td { padding: 7px 0; border-bottom: 1px solid #e6dbbd; font-weight: 700; line-height: 1.3; vertical-align: baseline; }
  .id-details td.doc-label { width: 165px; font-size: 19px; font-weight: 400; }
</style>
<div class="doc id-card">
  ${renderIlluminatedFrame({ width: WIDTH, height: HEIGHT, inset: 24, notch: 34 })}

  <div class="id-content">
    <div style="width: 226px; flex: none;">
      <div class="id-photo">${photo}</div>
      <div class="id-role">${e(getCardTitle(data.role))}</div>
      <div style="margin: 14px 0 0 8px;">
        ${renderSignature({
          signatureUrl: data.signatureUrl,
          stampUrl: data.stampUrl,
          height: 98,
          captionHtml: `<b style="font-size: 16px;">Founder / CEO</b>`,
        })}
      </div>
    </div>

    <div style="flex: 1; min-width: 0;">
      <div style="display: flex; align-items: center; gap: 16px;">
        <img src="${e(data.logoUrl)}" alt="Logo" style="width: 104px; height: 104px; flex: none;" />
        <div>
          <h1 class="doc-name" style="font-size: 32px; white-space: nowrap;">${e(BRAND_CONFIG.name)}</h1>
          ${renderHadith("font-size: 31px; text-align: left;")}
        </div>
      </div>

      <div class="id-number"><span>Registration No.</span><b>${e(data.registrationNo || "PENDING")}</b></div>

      <table class="id-details">
        <tbody>
          ${row("Name", data.studentName)}
          ${row("Father&#39;s Name", data.fathersName)}
          ${row("Residence", data.residence)}
          ${row("Email", data.email)}
          ${row("Phone", data.phone)}
          ${row("Date of Birth", data.dob)}
        </tbody>
      </table>
      <p style="margin-top: 10px; font-size: 19px; font-weight: 600; color: ${PDF_COLORS.green};">${e(BRAND_CONFIG.websiteUrl.replace(/^https?:\/\//, ""))}</p>
    </div>
  </div>
</div>
`;
}

export async function generateIdCardPdf(user: {
  name: string | null;
  fatherName: string | null;
  address: string | null;
  email: string;
  whatsapp: string | null;
  dateOfBirth: Date | null;
  registrationNumber: string | null;
  image: string | null;
  gender?: Gender | string | null;
}): Promise<Buffer> {
  const targetRole = await resolveUserRole(user.email);

  const { base64Logo, base64Signature, base64Stamp } = await loadStandardPdfAssets();

  const base64ProfilePic = await loadProfilePictureAsBase64(user.image, user.gender);

  const dobFormatted = user.dateOfBirth 
    ? user.dateOfBirth.toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "2-digit",
      })
    : "N/A";

  const data = {
    studentName: user.name || "",
    fathersName: user.fatherName || "",
    residence: user.address || "",
    email: user.email || "",
    phone: user.whatsapp || "",
    dob: user.dateOfBirth ? dobFormatted : "",
    registrationNo: user.registrationNumber || "PENDING",
    profilePicUrl: base64ProfilePic || undefined,
    logoUrl: base64Logo,
    signatureUrl: base64Signature,
    stampUrl: base64Stamp,
    role: targetRole,
  };

  const htmlString = await wrapHtmlForPdf(renderIdCardToHtml(data));
  const pdfBuffer = await generatePdfFromHtml(htmlString, { 
    width: "1011px", 
    height: "638px" 
  });

  return pdfBuffer;
}
