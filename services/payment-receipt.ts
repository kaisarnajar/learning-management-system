import { prisma } from "@/utils/prisma";
import { getSocialLinksSettings, formatWhatsAppForDisplay } from "@/services/social-links";
import { getAcademySettings } from "@/services/academy-settings";
import { INVOICE_TERMS, AUTHORITY_SIGNATURE } from "@/services/academy-contact";
import { ReceiptData } from "@/types/receipt";
import { incomePaymentTypeLabel } from "@/services/monthly-payment-status";
import { loadStandardPdfAssets } from "@/services/pdf-generator";
import { PAYMENTS } from "@/config/constants/payments";
import { paymentMethodFromText, paymentTypeOf } from "@/services/status-compat";
import { periodKeyFromLabel, stripWaiverSuffix } from "@/services/payment-period";
import { formatBusinessDisplayDate } from "@/services/business-time";

/** The receipt's fee description; recurring fees include the billing period. */
function receiptFeeTypeLabel(record: ReceiptRecordInput): string {
  if (record.paymentType === PAYMENTS.TYPES.BOOK_ORDER) return "Books";
  const fallback = incomePaymentTypeLabel(record.paymentType);
  const type = paymentTypeOf(record);
  if (!type || type === "ENROLLMENT" || type === "MANUAL" || type === "BOOK_PURCHASE") return fallback;
  const label = record.submission?.label ?? record.description;
  if (!label || !periodKeyFromLabel(type, label)) return fallback;
  return stripWaiverSuffix(label);
}


/**
 * Resolves the book order a payment record paid for: by the bookOrderId link
 * first, falling back to the legacy "Book order #XXXXXX" description match
 * for records that pre-date the link (scripts/backfill-book-order-links.ts).
 */
export async function findBookOrderForRecord(record: {
  userId: string;
  amountInrPaise: number;
  description: string | null;
  bookOrderId?: string | null;
}) {
  if (record.bookOrderId) {
    return prisma.bookOrder.findUnique({ where: { id: record.bookOrderId } });
  }
  const match = record.description?.match(/Book order #([A-Z0-9]+)/i);
  if (!match) return null;
  return prisma.bookOrder.findFirst({
    where: {
      userId: record.userId,
      id: { endsWith: match[1].toLowerCase() },
      totalAmountInrPaise: record.amountInrPaise,
    },
    orderBy: { createdAt: "desc" },
  });
}

export function getReceiptFilename(courseTitle: string, paymentRecordId: string): string {
  const slug = courseTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
  return `invoice-${slug || "payment"}-${paymentRecordId.slice(0, 8)}.pdf`;
}

async function currentCourseFeePaise(
  courseId: string,
  record: Parameters<typeof paymentTypeOf>[0],
): Promise<number | null> {
  const { getCourseById } = await import("@/services/courses");
  const { getMonthlyFeePaise, getRegistrationFeePaise } = await import("@/services/course-pricing");
  const course = await getCourseById(courseId);
  if (!course) return null;
  return paymentTypeOf(record) === "ENROLLMENT" ? getRegistrationFeePaise(course) : getMonthlyFeePaise(course);
}

export type ReceiptRecordInput = {
  id: string;
  userId: string;
  courseId?: string | null;
  amountInrPaise: number;
  paymentType: string | null;
  description: string | null;
  invoiceNumber: string | null;
  receiptGeneratedAt: Date | null;
  receiptFeeAmountPaise: number | null;
  receiptGstAmountPaise: number | null;
  receiptShippingAmountPaise?: number | null;
  bookOrderId?: string | null;
  user: {
    name: string | null;
    address: string | null;
    whatsapp: string | null;
  };
  submission?: {
    paymentMethod: string | null;
    upiTransactionId: string | null;
    label: string | null;
    couponId?: string | null;
    /** Fee before any coupon when the submission was made; null for older rows. */
    baseFeePaise?: number | null;
  } | null;
};

export async function prepareReceiptData(
  record: ReceiptRecordInput,
  courseTitle: string,
  options?: {
    invoiceNumberOverride?: string;
    includeGstOverride?: boolean;
    baseAmountPaiseOverride?: number;
    gstAmountPaiseOverride?: number;
  }
): Promise<{ receiptData: ReceiptData; filename: string }> {
  let finalCourseTitle = courseTitle;
  let shippingAmount = 0;
  let paymentMethod = record.submission?.paymentMethod || record.paymentType || "MANUAL";
  
  if (record.paymentType === PAYMENTS.TYPES.BOOK_ORDER) {
    finalCourseTitle = "Book Order";
    const bookOrder = await findBookOrderForRecord(record);
    // Prefer the shipping amount captured at generation time so the printed
    // rows always reconcile with the stored base/GST split.
    const shippingPaise = record.receiptShippingAmountPaise ?? bookOrder?.shippingChargeInrPaise ?? 0;
    shippingAmount = shippingPaise / 100;
    if (bookOrder?.paymentMethod) {
      paymentMethod = bookOrder.paymentMethod;
    }
  }

  let originalAmount: number | undefined = undefined;
  let discountAmount: number | undefined = undefined;
  let discountPercentage: number | undefined = undefined;

  const isWaiverOrDiscountUsed =
    Boolean(record.submission?.couponId) ||
    Boolean(record.description?.toLowerCase().includes("waiver")) ||
    Boolean(record.submission?.label?.toLowerCase().includes("waiver")) ||
    paymentMethodFromText(record.submission?.paymentMethod) === "WAIVER";

  if (record.courseId && isWaiverOrDiscountUsed) {
    // The fee in force when the student paid; the course's current fee only
    // for submissions made before the snapshot existed.
    const fullFeePaise = record.submission?.baseFeePaise ?? (await currentCourseFeePaise(record.courseId, record));

    if (fullFeePaise != null && fullFeePaise > 0 && fullFeePaise > record.amountInrPaise) {
      originalAmount = fullFeePaise / 100;
      discountAmount = (fullFeePaise - record.amountInrPaise) / 100;
      discountPercentage = Math.round(((fullFeePaise - record.amountInrPaise) / fullFeePaise) * 100);
    }
  }

  if (!discountPercentage && isWaiverOrDiscountUsed && record.description) {
    const waiverMatch = record.description.match(/(\d+)%\s*(Fee Waiver|OFF)/i);
    if (waiverMatch) {
      discountPercentage = parseInt(waiverMatch[1], 10);
    }
  }

  const filename = getReceiptFilename(finalCourseTitle, record.id);
  
  const [socialLinks, academySettings, assets] = await Promise.all([
    getSocialLinksSettings(),
    getAcademySettings(),
    loadStandardPdfAssets(),
  ]);

  const invoiceNumber = options?.invoiceNumberOverride || record.invoiceNumber || "";
  const dateFormatted = formatBusinessDisplayDate(record.receiptGeneratedAt || new Date());

  const baseAmount = options?.baseAmountPaiseOverride !== undefined
    ? options.baseAmountPaiseOverride
    : record.receiptFeeAmountPaise;

  const gstAmount = options?.gstAmountPaiseOverride !== undefined
    ? options.gstAmountPaiseOverride
    : record.receiptGstAmountPaise;

  const receiptData: ReceiptData = {
    academy: {
      name: academySettings.academyName,
      address: academySettings.academyAddress,
      phone: formatWhatsAppForDisplay(socialLinks.whatsappNumber) || "",
      email: socialLinks.contactEmail || "",
      website: academySettings.academyWebsite,
      logoUrl: assets.base64Logo,
    },
    student: {
      name: record.user.name || "Student",
      address: record.user.address || "N/A",
      phone: record.user.whatsapp ? formatWhatsAppForDisplay(record.user.whatsapp) : "N/A",
    },
    payment: {
      receiptId: invoiceNumber,
      date: dateFormatted,
      method: paymentMethod,
      courseName: finalCourseTitle,
      amount: record.amountInrPaise / 100,
      baseAmount: baseAmount ? baseAmount / 100 : undefined,
      gstAmount: gstAmount ? gstAmount / 100 : undefined,
      gstRatePercent: gstAmount ? PAYMENTS.GST_PERCENTAGE : undefined,
      shippingAmount: shippingAmount > 0 ? shippingAmount : undefined,
      discountAmount,
      discountPercentage,
      originalAmount,
      currency: "₹",
      typeLabel: receiptFeeTypeLabel(record),
    },
    authority: {
      name: AUTHORITY_SIGNATURE.name,
      designation: AUTHORITY_SIGNATURE.designation,
      signatureUrl: assets.base64Signature,
      stampUrl: assets.base64Stamp,
    },
    termsAndConditions: [...INVOICE_TERMS],
  };

  return { receiptData, filename };
}
