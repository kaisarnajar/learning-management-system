import { describe, expect, it } from "vitest";
import { renderAttendanceCardToHtml, type AttendanceCardData } from "@/utils/attendance-card-html";

function card(count: number): AttendanceCardData {
  const records = Array.from({ length: count }, (_, i) => ({
    date: `${i + 1} Day 2026`,
    status: (i % 3 === 0 ? "Absent" : "Present") as "Present" | "Absent",
  }));
  return {
    academyName: "Academy", academyAddress: "1 Road", academyPhone: "123", academyEmail: "a@example.test",
    academyWebsite: "example.test", logoUrl: "data:image/png;base64,AA==", studentName: "Student", rollNumber: "01",
    studentEmail: "s@example.test", courseTitle: "Tajweed", issueDate: "2 December 2026", records,
    totalClasses: count, totalPresent: 0, totalAbsent: 0, attendancePercentage: 0,
    signatureUrl: "", stampUrl: "", authorityName: "Director", authorityDesignation: "Director",
  };
}

/** Rows were split into pages by a guessed count, overflowed A4 and printed over the next page's header. */
describe("attendance card layout", () => {
  it.each([0, 10, 30, 80, 150])("renders every one of %i rows once, in one flowing table", (count) => {
    const html = renderAttendanceCardToHtml(card(count));

    for (let i = 1; i <= count; i++) expect(html.split(`>${i} Day 2026<`)).toHaveLength(2);
    expect(html.match(/class="attendance-table/g)).toHaveLength(1);
    expect(html.match(/Student Attendance Card/g)).toHaveLength(1);
    expect(html.match(/Total Classes/g)).toHaveLength(1);
    if (count === 0) expect(html).toContain("No attendance records found for this student.");
  });

  it("lets Chromium paginate: repeated header and column headings, rows never split, no fixed-height pages", () => {
    const html = renderAttendanceCardToHtml(card(80));

    expect(html).toContain("@page { size: A4; margin: 10mm; }");
    expect(html).toMatch(/\.card-layout > thead \{ display: table-header-group; \}/);
    expect(html).toMatch(/\.attendance-table > thead \{ display: table-header-group; \}/);
    expect(html).toMatch(/\.attendance-table tr \{ break-inside: avoid;/);
    expect(html).toMatch(/\.card-frame \{\s*position: fixed;/);
    expect(html).not.toContain("page-container");
    expect(html).not.toContain("297mm");
  });
});
