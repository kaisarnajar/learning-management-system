import { z } from "zod";
import { rupeesToPaise } from "@/utils/form";
import { MAX_ORDER_QTY } from "@/config/constants/business";
import { MANUAL_PAYMENT_MAX_INR, MANUAL_PAYMENT_MIN_INR, PAYMENT_PROOF_REQUIRED_MESSAGE } from "@/config/constants/payments";
import {
  PROFILE_COUNTRY_CODES,
  getProfileCountryOrDefault,
  isValidProfileLocalNumber,
} from "@/services/countries";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_OTHER, EXPENSE_CATEGORY_TEACHER_SALARY } from "@/services/expense-categories";
import { isPaymentYearAllowed } from "@/utils/payment-years";
import { businessDateFromToday, businessDayStart } from "@/services/business-time";
import { OCCUPATION_VALUES } from "@/services/occupations";
import { publicStorageHosts } from "@/config/storage-urls";

export const levelEnum = z.enum(["Beginner", "Intermediate", "Advanced"]);

export const feeFrequencyEnum = z.enum([
  "MONTHLY",
  "EVERY_3_MONTHS",
  "EVERY_6_MONTHS",
  "YEARLY",
  "ONE_TIME",
]).optional().default("MONTHLY");

export const courseStatusEnum = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ONGOING",
  "COMPLETED",
  "ON_HOLD",
  "COMING_SOON",
]);

export const courseCategoryEnum = z.string().trim().min(2, "Category is required.").max(100, "Category is too long.");

export const courseSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(10, "Description is required"),
  startDate: z.string().min(1, "Start date is required."),
  duration: z.string().trim().min(1, "Duration is required.").max(80, "Duration is too long."),
  level: levelEnum,
  category: courseCategoryEnum,
  enrollmentFeeInr: z.coerce.number().min(0, "Enrollment fee cannot be negative."),
  monthlyFeeInr: z.coerce.number().min(0, "Fee amount cannot be negative."),
  feeFrequency: feeFrequencyEnum,
  teacherId: z.string().min(1, "Teacher is required"),
  status: courseStatusEnum,
});

/** Admin teacher profile fields (name comes from the linked user account). */
export const teacherAdminSchema = z.object({
  email: z.string().trim().email("Enter the teacher's registered account email."),
  specialization: z.string().min(2, "Specialization is required"),
  bio: z.string().min(10, "Bio is required"),
  initials: z
    .string()
    .trim()
    .max(4, "Max 4 characters")
    .optional()
    .or(z.literal("")),
  published: z.coerce.boolean(),
});

export const libraryLanguageEnum = z.string().trim().min(2, "Language is required.").max(100, "Language is too long.");
export const libraryTopicEnum = z.string().trim().min(2, "Topic is required.").max(100, "Topic is too long.");

export const libraryItemSchema = z.object({
  title: z.string().min(2, "Title is required"),
  author: z.string().min(2, "Author is required"),
  topic: libraryTopicEnum,
  level: levelEnum,
  language: libraryLanguageEnum,
  pdfUrl: z
    .string()
    .trim()
    .min(1, "PDF URL is required.")
    .url("Enter a valid PDF URL.")
    .refine((value) => /^https?:\/\//i.test(value), "PDF URL must start with http:// or https://."),
  published: z.coerce.boolean(),
});

export const fatwaCategoryEnum = z.string().trim().min(2, "Select a topic.").max(100, "Topic is too long.");

export const fatwaQuestionSchema = z.object({
  category: fatwaCategoryEnum,
  title: z.string().trim().min(10, "Title must be at least 10 characters.").max(200),
  question: z.string().trim().min(30, "Question must be at least 30 characters.").max(5000),
  askerName: z.string().trim().min(2, "Name is required.").max(100),
  askerEmail: z.string().trim().email("Enter a valid email address."),
});

export const fatwaAnswerSchema = z.object({
  answer: z.string().trim().min(20, "Answer must be at least 20 characters.").max(10000),
});

export const adminEnrollUserSchema = z.object({
  email: z.string().trim().email("Enter a valid student email."),
  courseId: z.string().min(1, "Select a course."),
});

/**
 * bcrypt reads only the first 72 bytes of a password and silently ignores the
 * rest, so a new password is capped at 72 bytes of UTF-8 (72 ASCII
 * characters, fewer with accented letters or emoji) rather than characters.
 */
export const PASSWORD_MAX_BYTES = 72;
/**
 * Sign-in only bounds the input. Accounts created while 128 characters were
 * allowed may have longer passwords, which bcrypt truncated when hashing and
 * still matches when truncated the same way, so sign-in must not refuse them.
 */
export const LOGIN_PASSWORD_MAX_LENGTH = 1024;

const utf8Bytes = (value: string) => new TextEncoder().encode(value).length;

/** A password being set: register, reset and change. */
const newPasswordField = (requiredMessage: string) =>
  z
    .string(requiredMessage)
    .min(8, "Password must be at least 8 characters.")
    .refine((value) => utf8Bytes(value) <= PASSWORD_MAX_BYTES, {
      message: "Password must be at most 72 characters (fewer if it uses accented letters or emoji).",
    });

/** Shared by the web and mobile registration endpoints. */
export const registerSchema = z.object({
  name: z.string().trim().max(100, "Name must be at most 100 characters.").nullish(),
  email: z
    .string("Email and password are required.")
    .trim()
    .toLowerCase()
    .min(1, "Email and password are required.")
    .max(254, "Email must be at most 254 characters.")
    .email("Enter a valid email address."),
  password: newPasswordField("Email and password are required."),
  acceptPolicies: z.literal(true, {
    error: "You must accept the Terms & Conditions and Privacy Policy.",
  }),
});

/** Signed-in password change (mobile API). */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string("Enter your current password.").min(1, "Enter your current password."),
    newPassword: newPasswordField("Enter a new password."),
    /** The calling device's push token, kept when the others are removed. */
    deviceToken: z.string().trim().max(4096).optional(),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "The new password must be different from the current one.",
    path: ["newPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset link is invalid."),
    password: newPasswordField("Enter a new password."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const paymentSettingsSchema = z.object({
  upiId: z
    .string()
    .trim()
    .min(1, "UPI ID is required.")
    .max(120)
    .regex(/^[\w.-]+@[\w.-]+$/, "Enter a valid UPI ID (e.g. name@bank)."),
  upiNumber: z
    .string()
    .trim()
    .max(50)
    .regex(/^\d*$/, "Enter a valid UPI Number (digits only).")
    .optional()
    .or(z.literal("")),
  upiPayeeName: z.string().trim().min(1, "Payee name is required.").max(100),
  bankAccountName: z.string().trim().min(1, "Account name is required.").max(120),
  bankName: z.string().trim().min(1, "Bank name is required.").max(120),
  bankAccountNumber: z.string().trim().min(1, "Account number is required.").max(40),
  bankIfsc: z.string().trim().min(1, "IFSC is required.").max(20),
  bankBranch: z.string().trim().max(200).optional().or(z.literal("")),
  includeGstByDefault: z.boolean().default(false),
  feeWaiverEnabled: z.boolean().default(false),
  autoApproveFullWaivers: z.boolean().default(false),
});

/** Amount the client displayed; the server refuses the submission when it differs. */
export const expectedAmountPaiseSchema = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? undefined : value),
  z.coerce.number().int().nonnegative().optional(),
);

/**
 * A fee the client says costs money needs a UTR or a screenshot. The server
 * repeats the check once it has computed the amount (services/payments.ts),
 * which also covers clients that send no expected amount.
 */
function requirePaymentProof(
  data: { expectedAmountPaise?: number; upiTransactionId?: string | null; hasScreenshot?: boolean },
  ctx: z.RefinementCtx,
) {
  if ((data.expectedAmountPaise ?? 0) > 0 && !data.upiTransactionId && !data.hasScreenshot) {
    ctx.addIssue({ code: "custom", path: ["upiTransactionId"], message: PAYMENT_PROOF_REQUIRED_MESSAGE });
  }
}

export const monthlyPaymentSubmitSchema = z.object({
  courseId: z.string().min(1),
  paymentMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, "Select a valid month."),
  paymentYear: z
    .string()
    .regex(/^\d{4}$/, "Enter a valid year.")
    .refine(isPaymentYearAllowed, { message: "Select a fee year from the list." }),
  paymentMethod: z.enum(["upi", "bank"]).optional().or(z.literal("")).or(z.null()),
  upiTransactionId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9]*$/, "Reference should contain only letters and numbers.")
    .optional()
    .or(z.literal(""))
    .or(z.null()),
  couponId: z.string().optional().or(z.literal("")).or(z.null()),
  expectedAmountPaise: expectedAmountPaiseSchema,
  hasScreenshot: z.boolean().optional(),
}).superRefine(requirePaymentProof);

export const enrollmentPaymentSubmitSchema = z.object({
  courseId: z.string().min(1),
  paymentMethod: z.enum(["upi", "bank"]).optional().or(z.literal("")).or(z.null()),
  upiTransactionId: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9]*$/, "Reference should contain only letters and numbers.")
    .optional()
    .or(z.literal(""))
    .or(z.null()),
  couponId: z.string().optional().or(z.literal("")).or(z.null()),
  expectedAmountPaise: expectedAmountPaiseSchema,
  hasScreenshot: z.boolean().optional(),
}).superRefine(requirePaymentProof);

export const occupationEnum = z.enum(OCCUPATION_VALUES);

export const profileCountryEnum = z.enum(PROFILE_COUNTRY_CODES);

export const genderEnum = z.enum(["MALE", "FEMALE"], {
  message: "Gender is required.",
});

/** Base profile field rules shared by the web form and the mobile API. */
export const profileFieldsSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
    fatherName: z.string().trim().min(2, "Father's name must be at least 2 characters.").max(100),
    dateOfBirth: z
      .string()
      .min(1, "Date of birth is required.")
      .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date of birth.")
      .refine((value) => {
        const dob = new Date(value);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        return dob <= today;
      }, "Date of birth cannot be in the future.")
      .refine((value) => {
        const dob = new Date(value);
        const minAge = new Date();
        minAge.setFullYear(minAge.getFullYear() - 5);
        return dob <= minAge;
      }, "Enter a valid date of birth."),
    occupation: occupationEnum,
    address: z.string().trim().min(10, "Address must be at least 10 characters.").max(500),
    country: profileCountryEnum,
    whatsapp: z.string().trim(),
    gender: genderEnum,
  });

/** The WhatsApp number is a local number for the selected country (same rule on web and mobile). */
function refineLocalWhatsApp(data: { country?: string; whatsapp?: string }, ctx: z.RefinementCtx) {
  if (data.whatsapp === undefined) return;
  const country = getProfileCountryOrDefault(data.country);
  const digits = data.whatsapp.replace(/\D/g, "");

  if (!/^\d+$/.test(digits)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "WhatsApp number must contain only digits.",
      path: ["whatsapp"],
    });
    return;
  }

  if (!isValidProfileLocalNumber(country, digits)) {
    const lengthMessage =
      country.localNumberMinLength === country.localNumberMaxLength
        ? `WhatsApp number must be exactly ${country.localNumberMinLength} digits.`
        : `WhatsApp number must be ${country.localNumberMinLength} to ${country.localNumberMaxLength} digits.`;
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: lengthMessage,
      path: ["whatsapp"],
    });
  }
}

export const profileUpdateSchema = profileFieldsSchema.superRefine(refineLocalWhatsApp);

/**
 * Profile image URLs may only point at hosts the application itself stores
 * images on. user.image is later fetched server-side for the ID card, so an
 * arbitrary URL or local path would be an SSRF / file-read vector.
 */
export function isAllowedProfileImageUrl(value: string): boolean {
  if (value === "/assets/male_icon.png" || value === "/assets/female_icon.png") return true;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host.endsWith(".googleusercontent.com")) return true;
    return publicStorageHosts().includes(host);
  } catch {
    return false;
  }
}

export const profileImageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isAllowedProfileImageUrl, "Profile image must be hosted on the academy's storage.");

/**
 * The profile images a client may set directly: the two default avatars and a
 * Google account photo. An uploaded photo only ever arrives through
 * POST /api/v1/auth/me/photo, which stores it under the caller's own id;
 * accepting a storage URL here would let a user point their profile at
 * someone else's upload, and the next photo change would then delete it.
 */
export function isClientSettableProfileImage(value: string): boolean {
  if (value === "/assets/male_icon.png" || value === "/assets/female_icon.png") return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.hostname.toLowerCase().endsWith(".googleusercontent.com");
  } catch {
    return false;
  }
}

const apiProfileImageSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(isClientSettableProfileImage, "Upload a photo with POST /api/v1/auth/me/photo; only a default avatar or a Google photo can be set here.");

/**
 * Mobile API profile update: every field optional, no unknown keys, image
 * limited to the default avatars and Google photos. With `country` (ISO code, as on the web form) `whatsapp` is
 * the local number and follows that country's length rule; without it,
 * `whatsapp` is a full international number (7 to 15 digits, legacy clients).
 */
export const apiProfileUpdateSchema = profileFieldsSchema
  .extend({
    whatsapp: z
      .string()
      .trim()
      .regex(/^\+?\d{4,15}$/, "WhatsApp number must be 4 to 15 digits."),
    image: apiProfileImageSchema.nullable(),
  })
  .partial()
  .strict()
  .superRefine((data, ctx) => {
    if (data.country) {
      refineLocalWhatsApp(data, ctx);
    } else if (data.whatsapp !== undefined && !/^\+?\d{7,15}$/.test(data.whatsapp)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "WhatsApp number must be 7 to 15 digits.", path: ["whatsapp"] });
    }
  });

export const announcementCategoryEnum = z.enum([
  "EXAMS_TESTS",
  "ASSIGNMENTS_HOMEWORK",
  "STUDY_MATERIALS",
  "CLASS_SCHEDULE",
  "COURSE_ANNOUNCEMENT",
  "GENERAL_NOTICE",
]);

export const studentReviewSchema = z.object({
  quote: z
    .string()
    .trim()
    .min(20, "Your review must be at least 20 characters.")
    .max(1000, "Review must be at most 1000 characters."),
  course: z.string().trim().max(120).optional().or(z.literal("")),
  location: z.string().trim().max(120).optional().or(z.literal("")),
  rating: z.coerce
    .number()
    .int("Select a star rating from 1 to 5.")
    .min(1, "Select a star rating from 1 to 5.")
    .max(5, "Rating must be at most 5 stars."),
});

export const dailyInspirationKindEnum = z.enum(["QURAN", "HADITH"]);

export const dailyInspirationSchema = z.object({
  kind: dailyInspirationKindEnum,
  arabicText: z.string().trim().min(1, "Arabic text is required.").max(5000),
  englishTranslation: z
    .string()
    .trim()
    .min(1, "English translation is required.")
    .max(5000),
  reference: z.string().trim().max(300).optional().or(z.literal("")),
  published: z.coerce.boolean(),
});

export const siteAnnouncementSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(200),
  body: z.string().trim().min(10, "Message must be at least 10 characters.").max(10000),
  eventDate: z.string().trim().max(120).optional().or(z.literal("")),
  location: z.string().trim().max(200).optional().or(z.literal("")),
  showOnHomepage: z.boolean(),
  published: z.boolean(),
});

export const courseAnnouncementSchema = z.object({
  category: announcementCategoryEnum,
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(200),
  body: z.string().trim().min(10, "Message must be at least 10 characters.").max(10000),
});

/** A calendar day as the date input sends it; interpreted in the business timezone. */
export const calendarDateSchema = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.");

export const paymentRecordSchema = z.object({
  courseId: z.string().optional(),
  amountInr: z.coerce
    .number("Enter the amount.")
    .min(MANUAL_PAYMENT_MIN_INR, `Amount must be at least ₹${MANUAL_PAYMENT_MIN_INR}.`)
    .max(MANUAL_PAYMENT_MAX_INR, `Amount cannot exceed ₹${MANUAL_PAYMENT_MAX_INR.toLocaleString("en-IN")}.`)
    // Whole paise, as stored.
    .transform((rupees) => rupeesToPaise(rupees) / 100),
  paidAt: calendarDateSchema,
  paymentType: z.enum(["monthly", "quarterly", "half_yearly", "yearly", "one_time", "enrollment", "manual"]),
});

const expenseCategoryEnum = z.enum(EXPENSE_CATEGORIES, { message: "Choose a category." });

export const expenseSchema = z
  .object({
    category: expenseCategoryEnum,
    amountInr: z.coerce.number().positive("Amount must be greater than zero."),
    paidAt: calendarDateSchema,
    description: z.string().trim().max(500).optional(),
    /** Free text naming the category when "Other" is chosen. */
    note: z.string().trim().max(100, "Keep the category note under 100 characters.").optional(),
    teacherId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.category === EXPENSE_CATEGORY_OTHER && !data.note?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Specify what the expense was for.",
        path: ["note"],
      });
    }
    if (data.category === EXPENSE_CATEGORY_TEACHER_SALARY && !data.teacherId?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select a teacher for salary expenses.",
        path: ["teacherId"],
      });
    }
  });

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long.")
    .optional()
    .or(z.literal(""))
    .refine((value) => {
      if (!value) return true;
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Enter a valid phone number with 7 to 15 digits."),
  message: z
    .string()
    .trim()
    .min(20, "Your message must be at least 20 characters.")
    .max(5000, "Message must be at most 5000 characters."),
});

export const contactInquiryReplySchema = z.object({
  reply: z
    .string()
    .trim()
    .min(10, "Reply must be at least 10 characters.")
    .max(10000, "Reply must be at most 10000 characters."),
});

const bookStatusEnum = z.enum(["AVAILABLE", "OUT_OF_STOCK", "COMING_SOON"]);

export const bookSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(200, "Title is too long."),
  author: z.string().trim().min(2, "Author is required.").max(200, "Author is too long."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(5000, "Description is too long."),
  priceInr: z
    .string()
    .trim()
    .min(1, "Price is required.")
    .refine((v) => {
      const n = parseFloat(v);
      return !isNaN(n) && n >= 0;
    }, "Price must be a non-negative number."),
  mrpInr: z
    .string()
    .trim()
    .optional()
    .refine((v) => {
      if (!v || v === "") return true;
      const n = parseFloat(v);
      return !isNaN(n) && n >= 0;
    }, "MRP must be a non-negative number."),
  purchasePriceInr: z
    .string()
    .trim()
    .min(1, "Purchase price is required.")
    .refine((v) => {
      const n = parseFloat(v);
      return !isNaN(n) && n >= 0;
    }, "Purchase price must be a non-negative number."),
  inventoryPurchased: z
    .string()
    .trim()
    .min(1, "Inventory purchased is required.")
    .refine((v) => {
      const n = parseInt(v, 10);
      return !isNaN(n) && n >= 0;
    }, "Inventory must be a non-negative integer."),
  weightInGrams: z
    .string()
    .trim()
    .min(1, "Weight is required.")
    .refine((v) => {
      const n = parseInt(v, 10);
      return !isNaN(n) && n >= 0;
    }, "Weight must be a non-negative integer."),
  status: bookStatusEnum,
  published: z.boolean(),
  featuredOnHomepage: z.boolean().optional(),
});

export const waiverRequestSchema = z.object({
  courseId: z.string().trim().min(1, "Please select a course."),
  feeType: z.enum(["enrollment", "course", "both"], { message: "Please choose which fee the waiver is for." }),
  reason: z
    .string()
    .trim()
    .min(10, "Please provide a reason (at least 10 characters).")
    .max(1000, "Reason must be at most 1000 characters."),
});
export type WaiverRequestInput = z.infer<typeof waiverRequestSchema>;

const MAX_COPIES_MESSAGE = `You can order at most ${MAX_ORDER_QTY} copies of a book.`;

/** One line per book: repeated lines for the same book are added together. */
export function mergeBookLines<T extends { bookId: string; quantity: number }>(items: T[]): { bookId: string; quantity: number }[] {
  const byBook = new Map<string, number>();
  for (const item of items) byBook.set(item.bookId, (byBook.get(item.bookId) ?? 0) + item.quantity);
  return [...byBook].map(([bookId, quantity]) => ({ bookId, quantity }));
}

export const bookstoreCheckoutSchema = z.object({
  items: z.array(
    z.object({
      bookId: z.string().min(1, "Book ID is required."),
      quantity: z
        .number()
        .int()
        .min(1, "Quantity must be at least 1.")
        .max(MAX_ORDER_QTY, MAX_COPIES_MESSAGE),
    })
  ).min(1, "Cart cannot be empty.")
    // The per-book limit applies to the book, not to each line naming it.
    .transform(mergeBookLines)
    .refine((items) => items.every((item) => item.quantity <= MAX_ORDER_QTY), MAX_COPIES_MESSAGE),
  paymentMethod: z.string().min(1, "Payment method is required."),
  upiTransactionId: z.string().trim().min(1, "Transaction / UTR reference is required."),
  deliveryAddress: z.string().trim().min(10, "Delivery address must be at least 10 characters long."),
  deliveryPinCode: z.string().trim().regex(/^[0-9]{5,10}$/, "Valid pin code is required."),
  deliveryPhoneNumber: z.string().trim().regex(/^[0-9]{10,15}$/, "Valid phone number (10-15 digits) is required."),
  notes: z.string().trim().optional(),
  /** The total the client showed; optional so older app builds keep working. */
  expectedTotalPaise: expectedAmountPaiseSchema,
});

const isoDateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
  .refine((value) => businessDayStart(value) !== null, "Enter a valid date.");

const couponPercentage = z.coerce
  .number("Discount must be a number.")
  .int("Discount must be a whole number.")
  .min(1, "Discount must be at least 1%.")
  .max(100, "Discount cannot exceed 100%.");

const couponDateOrder = (value: { validFrom: string; validUntil: string }) =>
  value.validFrom <= value.validUntil;
const COUPON_DATE_ORDER_MESSAGE = "Valid until must be on or after valid from.";

const couponFieldsSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Code must be at least 3 characters.")
    .max(32, "Code must be at most 32 characters.")
    .regex(/^[A-Za-z0-9_-]+$/, "Code may only contain letters, numbers, hyphens and underscores.")
    .toUpperCase(),
  percentage: couponPercentage,
  validFrom: isoDateString,
  validUntil: isoDateString,
  courseId: z.string().optional().or(z.literal("")),
  gender: z.enum(["MALE", "FEMALE"]).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
  applyTo: z.enum(["BOTH", "ENROLLMENT", "COURSE"]).default("BOTH"),
});

/** Create or edit a DEFAULT (public) coupon. A future `validFrom` schedules the coupon. */
export const couponSchema = couponFieldsSchema.refine(couponDateOrder, {
  message: COUPON_DATE_ORDER_MESSAGE,
  path: ["validUntil"],
});

/** SPECIAL (per-student waiver) coupons only allow dates, percentage and active state to change. */
export const specialCouponUpdateSchema = couponFieldsSchema
  .pick({ percentage: true, validFrom: true, validUntil: true, isActive: true })
  .refine(couponDateOrder, { message: COUPON_DATE_ORDER_MESSAGE, path: ["validUntil"] });

/**
 * A SPECIAL coupon the admin issues straight to one student, without a waiver
 * request (CreateSpecialCouponDialog). "Both fees" issues two coupons, the
 * second named <code>-C, so the code leaves room for that suffix.
 */
export const specialCouponCreateSchema = couponFieldsSchema
  .pick({ code: true, percentage: true, validFrom: true, validUntil: true, applyTo: true })
  .extend({
    courseId: z.string().trim().min(1, "Choose a course."),
    userId: z.string().trim().min(1, "Choose a student."),
  })
  .refine(couponDateOrder, { message: COUPON_DATE_ORDER_MESSAGE, path: ["validUntil"] })
  // "Today" is the academy's calendar day, not the server's UTC one.
  .refine((value) => value.validUntil >= businessDateFromToday(), {
    message: "Valid until cannot be in the past.",
    path: ["validUntil"],
  })
  .refine((value) => value.applyTo !== "BOTH" || value.code.length <= 30, {
    message: "For both fees the code must be at most 30 characters (the course-fee coupon adds \"-C\").",
    path: ["code"],
  });

export type SpecialCouponCreateInput = z.infer<typeof specialCouponCreateSchema>;

export const couponRequestApprovalSchema = z.object({
  percentage: couponPercentage,
  // "Today" is the academy's calendar day, not the server's UTC one.
  validUntil: isoDateString.refine((value) => value >= businessDateFromToday(), "Valid until cannot be in the past."),
});

/**
 * A grade card save. `marksObtained: null` means "not graded": the student's
 * row is removed (or never created) instead of being stored as 0.
 */
export const courseGradeInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Exam title is required.")
      .max(200, "Exam title must be at most 200 characters."),
    maxMarks: z
      .number("Maximum marks must be a number.")
      .int("Maximum marks must be a whole number.")
      .min(1, "Maximum marks must be at least 1."),
    records: z.array(
      z.object({
        enrollmentId: z.string().min(1),
        marksObtained: z
          .number("Marks must be a number.")
          .finite("Marks must be a number.")
          .min(0, "Marks cannot be negative.")
          .nullable(),
      }),
    ),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    for (const record of value.records) {
      if (seen.has(record.enrollmentId)) {
        ctx.addIssue({ code: "custom", message: "A student appears more than once." });
        return;
      }
      seen.add(record.enrollmentId);
      if (record.marksObtained !== null && record.marksObtained > value.maxMarks) {
        ctx.addIssue({
          code: "custom",
          message: `Marks cannot exceed the maximum of ${value.maxMarks}.`,
        });
        return;
      }
    }
  });

export const slabSchema = z.object({
  minWeightGrams: z.coerce.number().int().min(0, "Minimum weight must be 0 or more."),
  maxWeightGrams: z.coerce.number().int().min(1, "Maximum weight must be at least 1."),
  chargeInr: z.coerce.number().min(0, "Charge cannot be negative."),
}).refine(data => data.maxWeightGrams > data.minWeightGrams, {
  message: "Maximum weight must be greater than minimum weight.",
  path: ["maxWeightGrams"]
});

/**
 * Admin edit of a student profile: the same field rules the student's own
 * profile form enforces (occupation and gender as enums, real date of birth,
 * address length), minus the country, which the admin form does not edit.
 */
export const adminStudentSchema = profileFieldsSchema.omit({ country: true }).extend({
  whatsapp: z.string().trim().min(5, "WhatsApp number is required.").max(20, "WhatsApp number is too long."),
});

