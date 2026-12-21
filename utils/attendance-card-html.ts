import { generatePdfFromHtml, loadStandardPdfAssets, wrapHtmlForPdf } from "@/services/pdf-generator";
import { prisma } from "@/utils/prisma";
import { getSocialLinksSettings, formatWhatsAppForDisplay } from "@/services/social-links";
import { getAcademySettings } from "@/services/academy-settings";
import { BRAND_CONFIG } from "@/config/brand";
import { AUTHORITY_SIGNATURE } from "@/services/academy-contact";
import { formatRollNumber } from "@/services/roll-numbers";
import { formatBusinessDisplayDate } from "@/services/business-time";
import { escapeHtml as e } from "@/utils/html-escape";
import { renderA4Document, renderFacts, renderTotals } from "@/utils/pdf-a4-layout";
import { PDF_COLORS } from "@/utils/pdf-theme";

export type AttendanceCardRecordData = {
  date: string;
  status: "Present" | "Absent";
};

export type AttendanceCardData = {
  academyName: string;
  academyAddress: string;
  academyPhone: string;
  academyEmail: string;
  academyWebsite: string;
  logoUrl: string;
  studentName: string;
  rollNumber: string;
  studentEmail: string;
  courseTitle: string;
  issueDate: string;
  records: AttendanceCardRecordData[];
  totalClasses: number;
  totalPresent: number;
  totalAbsent: number;
  attendancePercentage: number;
  signatureUrl: string;
  stampUrl: string;
  authorityName: string;
  authorityDesignation: string;
};

const ATTENDANCE_CSS = `
  .attendance-table > thead { display: table-header-group; }
  .attendance-table tr { break-inside: avoid; page-break-inside: avoid; }
  .attendance-table td { padding: 5px 14px; width: 25%; }
  .attendance-table .second { border-left: 1.5px solid ${PDF_COLORS.green}; }
`;

/**
 * Two classes per row, in date order from left to right, in one table that
 * Chromium splits across pages (see utils/pdf-a4-layout.ts). Splitting rows
 * into pages by a guessed count overflowed A4 and printed rows over the next
 * page's header.
 */
export function renderAttendanceCardToHtml(data: AttendanceCardData): string {
  const cells = (record: AttendanceCardRecordData | undefined, position: "first" | "second") =>
    record
      ? `<td class="${position}">${e(record.date)}</td><td class="num" style="font-weight: 600; color: ${record.status === "Present" ? "#1f6b4a" : "#b3261e"};">${e(record.status)}</td>`
      : `<td class="${position}"></td><td></td>`;

  const rows: string[] = [];
  for (let i = 0; i < data.records.length; i += 2) {
    rows.push(`<tr>${cells(data.records[i], "first")}${cells(data.records[i + 1], "second")}</tr>`);
  }

  const bodyHtml = `
    ${renderFacts([
      { label: "Student", value: data.studentName },
      { label: "Roll Number", value: data.rollNumber },
      { label: "Course", value: data.courseTitle },
      { label: "Issue Date", value: data.issueDate },
      { label: "Email", value: data.studentEmail },
    ])}

    <table class="attendance-table card-table">
      <thead>
        <tr><th>Date</th><th class="num">Status</th><th>Date</th><th class="num">Status</th></tr>
      </thead>
      <tbody>
        ${rows.join("") || `<tr><td colspan="4" class="card-empty">No attendance records found for this student.</td></tr>`}
      </tbody>
    </table>`;

  const summaryHtml = renderTotals([
    { label: "Total Classes", value: data.totalClasses },
    { label: "Total Present", value: data.totalPresent },
    { label: "Total Absent", value: data.totalAbsent },
    { label: "Attendance Rate", value: `${data.attendancePercentage}%` },
  ]);

  return renderA4Document({
    title: "Student Attendance Card",
    academy: {
      name: data.academyName,
      address: data.academyAddress,
      phone: data.academyPhone,
      email: data.academyEmail,
      website: data.academyWebsite,
      logoUrl: data.logoUrl,
    },
    authority: {
      name: data.authorityName,
      designation: data.authorityDesignation,
      signatureUrl: data.signatureUrl,
      stampUrl: data.stampUrl,
    },
    bodyHtml,
    summaryHtml,
    noteHtml: `This Attendance Card is an official attendance record issued by ${e(BRAND_CONFIG.name)}.`,
    extraCss: ATTENDANCE_CSS,
  });
}

export async function generateAttendanceCardPdf(enrollmentId: string): Promise<Buffer> {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        }
      }
    }
  });

  if (!enrollment) throw new Error("Enrollment not found");

  const course = await prisma.course.findUnique({
    where: { id: enrollment.courseId },
    select: {
      id: true,
      title: true,
    }
  });

  if (!course) throw new Error("Course not found");

  // Load attendance records
  const records = await prisma.courseAttendanceRecord.findMany({
    where: { enrollmentId },
    include: {
      attendance: {
        select: {
          date: true,
        }
      }
    },
    orderBy: {
      attendance: {
        date: "asc"
      }
    }
  });

  // Calculate stats
  const totalClasses = records.length;
  const totalPresent = records.filter((r) => r.isPresent).length;
  const totalAbsent = totalClasses - totalPresent;
  const attendancePercentage = totalClasses === 0 ? 0 : Math.round((totalPresent / totalClasses) * 100);

  // Load static assets
  const { base64Logo, base64Signature, base64Stamp } = await loadStandardPdfAssets();

  const [socialLinks, academySettings] = await Promise.all([
    getSocialLinksSettings(),
    getAcademySettings(),
  ]);

  const recordsData: AttendanceCardRecordData[] = records.map(r => ({
    date: r.attendance.date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
    status: r.isPresent ? "Present" : "Absent"
  }));

  const data: AttendanceCardData = {
    academyName: academySettings.academyName,
    academyAddress: academySettings.academyAddress,
    academyPhone: formatWhatsAppForDisplay(socialLinks.whatsappNumber) || "",
    academyEmail: socialLinks.contactEmail || "",
    academyWebsite: academySettings.academyWebsite,
    logoUrl: base64Logo,
    studentName: enrollment.user.name || "Student",
    rollNumber: formatRollNumber(enrollment.rollNumber),
    studentEmail: enrollment.user.email,
    courseTitle: course.title,
    issueDate: formatBusinessDisplayDate(new Date()),
    records: recordsData,
    totalClasses,
    totalPresent,
    totalAbsent,
    attendancePercentage,
    signatureUrl: base64Signature,
    stampUrl: base64Stamp,
    authorityName: AUTHORITY_SIGNATURE.name,
    authorityDesignation: AUTHORITY_SIGNATURE.designation
  };

  const html = await wrapHtmlForPdf(renderAttendanceCardToHtml(data));
  const pdfBuffer = await generatePdfFromHtml(html, {
    format: "A4",
    landscape: false
  });

  return pdfBuffer;
}
