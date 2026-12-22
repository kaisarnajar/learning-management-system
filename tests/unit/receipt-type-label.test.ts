import { describe, expect, it, vi } from "vitest";

vi.mock("@/services/social-links", () => ({
  getSocialLinksSettings: vi.fn(async () => ({ whatsappNumber: "", contactEmail: "" })),
  formatWhatsAppForDisplay: vi.fn(() => ""),
}));
vi.mock("@/services/academy-settings", () => ({
  getAcademySettings: vi.fn(async () => ({ academyName: "Academy", academyAddress: "", academyWebsite: "" })),
}));
vi.mock("@/services/pdf-generator", () => ({
  loadStandardPdfAssets: vi.fn(async () => ({ base64Logo: "", base64Signature: "", base64Stamp: "", base64Font: "" })),
}));

import { prepareReceiptData, type ReceiptRecordInput } from "@/services/payment-receipt";

function record(overrides: Partial<ReceiptRecordInput>): ReceiptRecordInput {
  return {
    id: "rec_1",
    userId: "user_1",
    courseId: null,
    amountInrPaise: 49_900,
    paymentType: "monthly",
    description: null,
    invoiceNumber: "DQA-INV/2026-27/00001",
    receiptGeneratedAt: new Date("2026-03-05T06:00:00.000Z"),
    receiptFeeAmountPaise: 49_900,
    receiptGstAmountPaise: 0,
    user: { name: "Student", address: null, whatsapp: null },
    submission: null,
    ...overrides,
  };
}

describe("receipt fee type labels", () => {
  it("names the month on a monthly fee receipt", async () => {
    const { receiptData } = await prepareReceiptData(
      record({ submission: { paymentMethod: "upi", upiTransactionId: "UTR1", label: "Monthly fee — March 2026" } }),
      "Tajweed Foundations",
    );

    expect(receiptData.payment.typeLabel).toBe("Monthly fee — March 2026");
  });

  it("names the month from the payment description when there is no submission", async () => {
    const { receiptData } = await prepareReceiptData(
      record({ description: "Monthly fee — January 2026" }),
      "Tajweed Foundations",
    );

    expect(receiptData.payment.typeLabel).toBe("Monthly fee — January 2026");
  });

  it("keeps the plain label for non-period fees", async () => {
    const { receiptData } = await prepareReceiptData(
      record({ paymentType: "enrollment", description: "Enrollment fee — Tajweed Foundations" }),
      "Tajweed Foundations",
    );

    expect(receiptData.payment.typeLabel).toBe("Enrollment fee");
  });
});
