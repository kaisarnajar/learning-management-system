import { generatePdfFromHtml, loadStandardPdfAssets, wrapHtmlForPdf } from "@/services/pdf-generator";
import { prisma } from "@/utils/prisma";
import { getSocialLinksSettings, formatWhatsAppForDisplay } from "@/services/social-links";
import { getAcademySettings } from "@/services/academy-settings";
import { BRAND_CONFIG } from "@/config/brand";
import { AUTHORITY_SIGNATURE } from "@/services/academy-contact";
import { formatRollNumber } from "@/services/roll-numbers";
import { formatBusinessDisplayDate } from "@/services/business-time";
import { withMarks } from "@/services/grades";
import { escapeHtml as e } from "@/utils/html-escape";
import { renderA4Document, renderFacts, renderTotals } from "@/utils/pdf-a4-layout";

export type GradeCardExamData = {
  title: string;
  date: string;
  marksObtained: number;
  maxMarks: number;
};

export type GradeCardData = {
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
  exams: GradeCardExamData[];
  totalExams: number;
  totalMarksObtained: number;
  totalMaxMarks: number;
  percentage: number;
  overallGrade: string;
  signatureUrl: string;
  stampUrl: string;
  authorityName: string;
  authorityDesignation: string;
};

export function getOverallGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  if (percentage >= 40) return "E";
  return "F";
}

export function renderGradeCardToHtml(data: GradeCardData): string {
  const rows = data.exams
    .map((exam) => `
        <tr>
          <td><b>${e(exam.title)}</b></td>
          <td style="white-space: nowrap;">${e(exam.date)}</td>
          <td class="num"><b>${e(exam.marksObtained)}</b></td>
          <td class="num">${e(exam.maxMarks)}</td>
        </tr>`)
    .join("");

  const bodyHtml = `
    ${renderFacts([
      { label: "Student", value: data.studentName },
      { label: "Roll Number", value: data.rollNumber },
      { label: "Course", value: data.courseTitle },
      { label: "Issue Date", value: data.issueDate },
      { label: "Email", value: data.studentEmail },
    ])}

    <table class="card-table">
      <thead>
        <tr><th>Exam / Test Name</th><th>Date</th><th class="num">Marks Obtained</th><th class="num">Max Marks</th></tr>
      </thead>
      <tbody>
        ${rows || `<tr><td colspan="4" class="card-empty">No exams recorded for this student.</td></tr>`}
      </tbody>
    </table>`;

  const summaryHtml = renderTotals([
    { label: "Total Exams", value: data.totalExams },
    { label: "Marks Obtained", value: `${data.totalMarksObtained} / ${data.totalMaxMarks}` },
    { label: "Percentage", value: `${data.percentage}%` },
    { label: "Overall Grade", value: data.overallGrade },
  ]);

  return renderA4Document({
    title: "Student Grade Card",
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
    noteHtml: `This Grade Card is an official academic record issued by ${e(BRAND_CONFIG.name)}.`,
  });
}

export async function generateGradeCardPdf(enrollmentId: string): Promise<Buffer> {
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

  // Load records
  const records = (await prisma.courseGradeRecord.findMany({
    where: { enrollmentId },
    include: {
      grade: {
        select: {
          title: true,
          date: true,
          maxMarks: true,
        }
      }
    },
    orderBy: {
      grade: {
        date: "asc"
      }
    }
  })).map(withMarks);

  // Calculate totals
  const totalExams = records.length;
  let totalMarksObtained = 0;
  let totalMaxMarks = 0;

  for (const record of records) {
    totalMarksObtained += record.marksObtained;
    totalMaxMarks += record.grade.maxMarks;
  }

  // Float sums print as 27.299999999999997; marks are kept to 2 decimals.
  totalMarksObtained = Math.round(totalMarksObtained * 100) / 100;
  // The letter comes from the exact ratio: 89.5 % is an A, not an A+, and 39.5 % is not a pass.
  const exactPercentage = totalMaxMarks === 0 ? 0 : (totalMarksObtained / totalMaxMarks) * 100;
  const percentage = Math.round(exactPercentage);
  const overallGrade = totalMaxMarks === 0 ? "—" : getOverallGrade(exactPercentage);

  // Load static assets
  const { base64Logo, base64Signature, base64Stamp } = await loadStandardPdfAssets();

  const [socialLinks, academySettings] = await Promise.all([
    getSocialLinksSettings(),
    getAcademySettings(),
  ]);

  const examsData: GradeCardExamData[] = records.map(r => ({
    title: r.grade.title,
    date: r.grade.date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
    marksObtained: r.marksObtained,
    maxMarks: r.grade.maxMarks
  }));

  const data: GradeCardData = {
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
    exams: examsData,
    totalExams,
    totalMarksObtained,
    totalMaxMarks,
    percentage,
    overallGrade,
    signatureUrl: base64Signature,
    stampUrl: base64Stamp,
    authorityName: AUTHORITY_SIGNATURE.name,
    authorityDesignation: AUTHORITY_SIGNATURE.designation
  };

  const html = await wrapHtmlForPdf(renderGradeCardToHtml(data));
  const pdfBuffer = await generatePdfFromHtml(html, {
    format: "A4",
    landscape: false
  });

  return pdfBuffer;
}
