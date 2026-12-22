import type { Prisma, PrismaClient } from "@prisma/client";
import {
  EXPENSE_CATEGORY_MARKETING,
  EXPENSE_CATEGORY_OFFICE_MISC,
  EXPENSE_CATEGORY_OTHER,
  EXPENSE_CATEGORY_SOFTWARE_TOOLS,
  EXPENSE_CATEGORY_TEACHER_SALARY,
  EXPENSE_CATEGORY_WEBSITE_HOSTING,
} from "../services/expense-categories";
import type { DemoVolumeConfig } from "./seed-demo-volume";

const pad = (value: number, length = 4) => String(value).padStart(length, "0");
const volumeStudentId = (index: number) => `seed-volume-student-${pad(index)}`;
const volumeStudentEmail = (index: number) => `volume-student-${pad(index)}@seed.local`;
const volumeTeacherId = (index: number) => `seed-volume-teacher-${pad(index)}`;
const volumeTeacherUserId = (index: number) => `seed-volume-teacher-user-${pad(index)}`;
const volumeCourseId = (index: number) => `seed-volume-course-${pad(index)}`;

function dateUtc(year: number, month: number, day: number, hour = 10) {
  return new Date(Date.UTC(year, month - 1, day, hour));
}

async function insertMany<T>(label: string, rows: T[], insert: (chunk: T[]) => Promise<unknown>) {
  const chunkSize = 1_000;
  for (let start = 0; start < rows.length; start += chunkSize) {
    await insert(rows.slice(start, start + chunkSize));
  }
  if (rows.length > 0) console.log(`  ${label}: ${rows.length}`);
}

const BOOK_STATUSES = ["AVAILABLE", "AVAILABLE", "AVAILABLE", "OUT_OF_STOCK", "COMING_SOON"] as const;
const ORDER_STATUSES = [
  "PENDING_VERIFICATION", "APPROVED", "SHIPPED", "DECLINED", "REFUNDED",
] as const;
const REVIEW_STATUSES = ["APPROVED", "APPROVED", "APPROVED", "PENDING", "REJECTED"] as const;
const FATWA_STATUSES = ["APPROVED", "APPROVED", "APPROVED", "PENDING", "REJECTED"] as const;
const COUPON_REQUEST_STATUSES = ["APPROVED", "PENDING", "REJECTED"] as const;
const ANNOUNCEMENT_CATEGORIES = [
  "COURSE_ANNOUNCEMENT", "CLASS_SCHEDULE", "ASSIGNMENTS_HOMEWORK",
  "STUDY_MATERIALS", "EXAMS_TESTS", "GENERAL_NOTICE",
] as const;
const EXPENSE_CATEGORIES = [
  EXPENSE_CATEGORY_WEBSITE_HOSTING,
  EXPENSE_CATEGORY_MARKETING,
  EXPENSE_CATEGORY_SOFTWARE_TOOLS,
  EXPENSE_CATEGORY_OFFICE_MISC,
  EXPENSE_CATEGORY_OTHER,
] as const;
const NOTIFICATION_TYPES = [
  "PAYMENT_APPROVED", "ENROLLMENT_APPROVED", "ENROLLMENT_REJECTED",
  "COURSE_ANNOUNCEMENT", "PERSONAL_MESSAGE", "SITE_ANNOUNCEMENT",
  "BOOK_ORDER_APPROVED", "BOOK_ORDER_DECLINED", "BOOK_ORDER_SHIPPED",
  "BOOK_ORDER_REFUNDED",
] as const;

/**
 * Secondary volume: fills the remaining admin/student tables (finance,
 * bookstore, announcements, fatwa, contact, reviews, coupons, attendance,
 * grades, notifications, tokens and outbox) with deterministic rows.
 */
export async function seedDemoVolumeExtras(
  prisma: PrismaClient,
  config: DemoVolumeConfig,
  activeEnrollmentIds: string[],
) {
  const count = config.perType;
  const firstTeacherUserId = config.teachers > 0 ? volumeTeacherUserId(1) : null;
  const volumeEnrollments = await prisma.enrollment.findMany({
    where: { id: { in: activeEnrollmentIds } },
    select: { id: true, userId: true, courseId: true },
  });
  const volumeEnrollmentById = new Map(volumeEnrollments.map((enrollment) => [enrollment.id, enrollment]));

  // --- Expenses -----------------------------------------------------------
  const expenses: Prisma.ExpenseCreateManyInput[] = [];
  for (let teacherIndex = 1; teacherIndex <= config.teachers; teacherIndex += 1) {
    for (let month = 1; month <= 6; month += 1) {
      expenses.push({
        id: `seed-volume-expense-salary-${pad(teacherIndex)}-${month}`,
        category: EXPENSE_CATEGORY_TEACHER_SALARY,
        teacherId: volumeTeacherId(teacherIndex),
        amountInrPaise: 18_000_00 + ((teacherIndex * 7 + month) % 12) * 1_000_00,
        paidAt: dateUtc(2026, month, 1),
        description: `${String(month).padStart(2, "0")}/2026 salary — volume teacher ${teacherIndex}`,
        createdAt: dateUtc(2026, month, 1),
        updatedAt: dateUtc(2026, month, 1),
      });
    }
  }
  for (let index = 1; index <= count; index += 1) {
    const month = (index % 6) + 1;
    expenses.push({
      id: `seed-volume-expense-misc-${pad(index)}`,
      category: EXPENSE_CATEGORIES[index % EXPENSE_CATEGORIES.length] ?? EXPENSE_CATEGORY_OTHER,
      amountInrPaise: 250_00 + (index % 20) * 175_00,
      paidAt: dateUtc(2026, month, (index % 28) + 1),
      description: `Volume operational expense ${index}`,
      note: index % 5 === 0 ? "Auto-generated QA expense" : null,
      createdAt: dateUtc(2026, month, (index % 28) + 1),
      updatedAt: dateUtc(2026, month, (index % 28) + 1),
    });
  }

  // --- Site announcements + images ---------------------------------------
  const siteAnnouncements: Prisma.SiteAnnouncementCreateManyInput[] = [];
  const siteAnnouncementImages: Prisma.SiteAnnouncementImageCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const id = `seed-volume-site-announcement-${pad(index)}`;
    const published = index % 5 !== 0;
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    siteAnnouncements.push({
      id,
      title: `Volume announcement ${index}: admissions and events`,
      body: `Auto-generated announcement ${index} for staging list, homepage and filtering tests.`,
      eventDate: `${1 + (index % 28)} July 2026`,
      location: index % 2 === 0 ? "Online" : "Main campus, Srinagar",
      showOnHomepage: published && index % 4 === 0,
      published,
      createdById: firstTeacherUserId,
      createdAt,
      updatedAt: createdAt,
    });
    if (index <= 25) {
      siteAnnouncementImages.push({
        id: `seed-volume-site-announcement-image-${pad(index)}`,
        siteAnnouncementId: id,
        imagePath: "seed/volume-announcement.jpg",
        caption: `Announcement ${index} image`,
        sortOrder: 0,
        createdAt,
      });
    }
  }

  // --- Daily inspirations -------------------------------------------------
  const inspirations: Prisma.DailyInspirationCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const kind = index % 2 === 0 ? "HADITH" : "QURAN";
    const updatedAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    inspirations.push({
      id: `seed-volume-inspiration-${pad(index)}`,
      kind,
      arabicText: kind === "QURAN" ? "وَاذْكُرُوا اللَّهَ كَثِيرًا" : "طَلَبُ الْعِلْمِ فَرِيضَةٌ",
      englishTranslation: `Volume ${kind === "QURAN" ? "Qur'an" : "Hadith"} inspiration ${index}.`,
      reference: kind === "QURAN" ? "Qur'an 33:41" : "Ibn Majah",
      published: index % 4 !== 0,
      createdById: firstTeacherUserId,
      createdAt: new Date(updatedAt.getTime() - 7 * 86_400_000),
      updatedAt,
    });
  }

  // --- Fatwa questions ----------------------------------------------------
  const fatwas: Prisma.FatwaQuestionCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const status = FATWA_STATUSES[index % FATWA_STATUSES.length] ?? "APPROVED";
    const answered = status === "APPROVED";
    const studentIndex = config.students > 0 && index % 4 === 0 ? (index % config.students) + 1 : null;
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    fatwas.push({
      id: `seed-volume-fatwa-${pad(index)}`,
      userId: studentIndex ? volumeStudentId(studentIndex) : null,
      askerName: studentIndex ? `Volume Student ${studentIndex}` : `Volume Guest ${index}`,
      askerEmail: studentIndex ? volumeStudentEmail(studentIndex) : `volume-guest-${index}@seed.local`,
      category: ["Fiqh", "Tajweed", "Quran", "Hadith", "Islam", "Others"][index % 6] ?? "Others",
      title: `Volume fatwa question ${index}`,
      question: `Auto-generated question ${index} for staging fatwa listing and moderation tests.`,
      answer: answered ? "This is an auto-generated answer for staging QA." : null,
      approvalStatus: status,
      answeredAt: answered ? new Date(createdAt.getTime() + 86_400_000) : null,
      answeredById: answered ? firstTeacherUserId : null,
      featuredOnHomepage: answered && index <= 10,
      featuredAt: answered && index <= 10 ? createdAt : null,
      createdAt,
      updatedAt: answered ? new Date(createdAt.getTime() + 86_400_000) : createdAt,
    });
  }

  // --- Contact inquiries --------------------------------------------------
  const contacts: Prisma.ContactInquiryCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const replied = index % 3 === 0;
    const studentIndex = config.students > 0 && index % 5 === 0 ? (index % config.students) + 1 : null;
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    contacts.push({
      id: `seed-volume-contact-${pad(index)}`,
      userId: studentIndex ? volumeStudentId(studentIndex) : null,
      name: studentIndex ? `Volume Student ${studentIndex}` : `Volume Visitor ${index}`,
      email: studentIndex ? volumeStudentEmail(studentIndex) : `volume-contact-${index}@seed.local`,
      phone: `9198${String(2_000_000 + index).padStart(8, "0")}`,
      message: `Volume contact message ${index}: please share course timings and fee details.`,
      reply: replied ? "Wa alaikum assalam. We have emailed the schedule." : null,
      repliedAt: replied ? new Date(createdAt.getTime() + 86_400_000) : null,
      repliedById: replied ? firstTeacherUserId : null,
      createdAt,
      updatedAt: replied ? new Date(createdAt.getTime() + 86_400_000) : createdAt,
    });
  }

  // --- Course announcements + private student messages -------------------
  const courseAnnouncements: Prisma.CourseAnnouncementCreateManyInput[] = [];
  const courseAnnouncementNotifications: Prisma.StudentNotificationCreateManyInput[] = [];
  for (let courseIndex = 1; courseIndex <= config.courses; courseIndex += 1) {
    for (let slot = 1; slot <= 3; slot += 1) {
      const id = `seed-volume-course-announcement-${pad(courseIndex)}-${slot}`;
      const category = ANNOUNCEMENT_CATEGORIES[(courseIndex + slot) % ANNOUNCEMENT_CATEGORIES.length] ?? "GENERAL_NOTICE";
      const createdAt = dateUtc(2026, (courseIndex % 6) + 1, ((courseIndex + slot) % 28) + 1);
      courseAnnouncements.push({
        id,
        courseId: volumeCourseId(courseIndex),
        teacherId: slot === 2 && config.teachers > 0 ? volumeTeacherId((courseIndex % config.teachers) + 1) : null,
        postedByAdmin: slot !== 2,
        authorName: slot === 2 ? `Volume Teacher ${(courseIndex % Math.max(config.teachers, 1)) + 1}` : "Academy Admin",
        category,
        title: `Volume course announcement ${slot} for batch ${pad(courseIndex)}`,
        body: `Auto-generated ${category.toLowerCase().replaceAll("_", " ")} message for staging QA.`,
        createdAt,
        updatedAt: createdAt,
      });
      if (slot === 1 && config.students > 0) {
        const userId = volumeStudentId((courseIndex % config.students) + 1);
        courseAnnouncementNotifications.push({
          id: `seed-volume-notification-course-${pad(courseIndex)}`,
          userId,
          type: "COURSE_ANNOUNCEMENT",
          title: `New course announcement — batch ${pad(courseIndex)}`,
          body: "A new announcement was posted in your course.",
          href: "/profile/courses",
          sourceType: "CourseAnnouncement",
          sourceId: id,
          createdAt,
        });
      }
    }
  }
  for (const [index, enrollmentId] of activeEnrollmentIds.slice(0, count).entries()) {
    const enrollment = volumeEnrollmentById.get(enrollmentId);
    if (!enrollment) continue;
    const userId = enrollment.userId;
    courseAnnouncements.push({
      id: `seed-volume-private-message-${pad(index + 1)}`,
      courseId: enrollment.courseId,
      enrollmentId,
      authorName: "Academy Admin",
      postedByAdmin: true,
      category: "GENERAL_NOTICE",
      title: `Private progress note ${index + 1}`,
      body: "Private message attached to a single enrolment for student-dashboard QA.",
      createdAt: dateUtc(2026, 4, (index % 28) + 1),
      updatedAt: dateUtc(2026, 4, (index % 28) + 1),
    });
    courseAnnouncementNotifications.push({
      id: `seed-volume-notification-private-${pad(index + 1)}`,
      userId,
      type: "PERSONAL_MESSAGE",
      title: "New personal message",
      body: "Your teacher left a private progress note.",
      href: "/profile/courses",
      sourceType: "CourseAnnouncement",
      sourceId: `seed-volume-private-message-${pad(index + 1)}`,
      createdAt: dateUtc(2026, 4, (index % 28) + 1),
    });
  }

  // --- Student reviews ----------------------------------------------------
  const reviews: Prisma.StudentReviewCreateManyInput[] = [];
  for (let index = 1; index <= count && config.students > 0; index += 1) {
    const status = REVIEW_STATUSES[index % REVIEW_STATUSES.length] ?? "APPROVED";
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    reviews.push({
      id: `seed-volume-review-${pad(index)}`,
      userId: volumeStudentId((index % config.students) + 1),
      quote: `Volume review ${index}: the classes are structured, consistent and beneficial.`,
      course: ["Quran Nazira", "Tajweed Intensive", "Hifz Foundation", "Arabic Grammar"][index % 4],
      location: ["Srinagar", "Baramulla", "Anantnag", "Pulwama"][index % 4],
      rating: 3 + (index % 3),
      status,
      featuredOnHomepage: status === "APPROVED" && index <= 10,
      featuredAt: status === "APPROVED" && index <= 10 ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    });
  }

  // --- Library items ------------------------------------------------------
  const libraryItems: Prisma.LibraryItemCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const published = index % 8 !== 0;
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    libraryItems.push({
      id: `seed-volume-library-${pad(index)}`,
      title: `Volume digital resource ${index}`,
      author: `Author ${index}`,
      topic: ["Quran", "Fiqh", "Seerah", "Aqeedah", "Hadith", "Arabic"][index % 6] ?? "Islam",
      level: ["Beginner", "Intermediate", "Advanced"][index % 3] ?? "Beginner",
      language: ["English", "Urdu", "Arabic"][index % 3] ?? "English",
      published,
      featuredOnHomepage: published && index <= 8,
      featuredAt: published && index <= 8 ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    });
  }

  // --- Books, orders, items and stock movements --------------------------
  const books: Prisma.BookCreateManyInput[] = [];
  const stockMovements: Prisma.BookStockMovementCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const id = `seed-volume-book-${pad(index)}`;
    const status = BOOK_STATUSES[index % BOOK_STATUSES.length] ?? "AVAILABLE";
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    const price = 150_00 + (index % 25) * 10_00;
    books.push({
      id,
      title: `Volume Book ${index}: Studies in Islam`,
      author: ["Imam Al-Ghazali", "Ibn Taymiyyah", "Imam An-Nawawi", "Ibn Kathir"][index % 4],
      description: `Auto-generated bookstore title ${index} for staging catalogue and inventory tests.`,
      priceInrPaise: price,
      mrpInrPaise: price + 100_00,
      purchasePriceInrPaise: Math.round(price * 0.6),
      weightInGrams: 200 + (index % 8) * 50,
      inventoryPurchased: 20 + (index % 50),
      status,
      published: index % 9 !== 0,
      featuredOnHomepage: index <= 8,
      featuredAt: index <= 8 ? createdAt : null,
      createdAt,
      updatedAt: createdAt,
    });
    stockMovements.push({
      id: `seed-volume-stock-adjustment-${pad(index)}`,
      bookId: id,
      delta: (index % 5) - 2,
      reason: "Stock recount adjustment (volume seed)",
      createdById: firstTeacherUserId,
      createdAt,
    });
  }

  const orders: Prisma.BookOrderCreateManyInput[] = [];
  const orderItems: Prisma.BookOrderItemCreateManyInput[] = [];
  const orderPayments: Prisma.PaymentRecordCreateManyInput[] = [];
  const orderNotifications: Prisma.StudentNotificationCreateManyInput[] = [];
  for (let index = 1; index <= count && config.students > 0 && count > 0; index += 1) {
    const orderId = `seed-volume-book-order-${pad(index)}`;
    const userId = volumeStudentId((index % config.students) + 1);
    const status = ORDER_STATUSES[index % ORDER_STATUSES.length] ?? "PENDING_VERIFICATION";
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    let total = 0;
    for (let item = 1; item <= 2; item += 1) {
      const bookIndex = ((index * 3 + item) % count) + 1;
      const price = 150_00 + (bookIndex % 25) * 10_00;
      const quantity = ((index + item) % 3) + 1;
      total += price * quantity;
      orderItems.push({
        id: `seed-volume-book-order-item-${pad(index)}-${item}`,
        orderId,
        bookId: `seed-volume-book-${pad(bookIndex)}`,
        quantity,
        priceAtPurchaseInrPaise: price,
        unitCostPaise: Math.round(price * 0.6),
        createdAt,
      });
    }
    const shipping = 50_00;
    orders.push({
      id: orderId,
      userId,
      totalAmountInrPaise: total + shipping,
      shippingChargeInrPaise: shipping,
      status,
      paymentMethod: index % 3 === 0 ? "bank" : "upi",
      upiTransactionId: `VOLBOOK${pad(index, 8)}`,
      notes: index % 4 === 0 ? "Please ship quickly." : null,
      deliveryAddress: `${index} Volume Test Street, Srinagar, J&K`,
      deliveryPinCode: `19000${index % 10}`,
      deliveryPhoneNumber: `9197${String(3_000_000 + index).padStart(8, "0")}`,
      courierServiceName: status === "SHIPPED" ? "India Post" : null,
      trackingId: status === "SHIPPED" ? `VOLTRACK${pad(index, 8)}` : null,
      createdAt,
      updatedAt: createdAt,
    });

    if (status === "APPROVED" || status === "SHIPPED" || status === "REFUNDED") {
      const paidAt = new Date(createdAt.getTime() + 86_400_000);
      orderPayments.push({
        id: `seed-volume-book-payment-${pad(index)}`,
        userId,
        amountInrPaise: total + shipping,
        paidAt,
        paymentType: "book_purchase",
        paymentTypeEnum: "BOOK_PURCHASE",
        invoiceNumber: `VOL-BOOK-INV-${pad(index)}`,
        description: `Book order ${orderId}`,
        bookOrderId: orderId,
        receiptShippingAmountPaise: shipping,
        receiptGeneratedAt: paidAt,
        receiptIncludesGst: false,
        receiptFeeAmountPaise: total,
        receiptGstAmountPaise: 0,
        voidedAt: status === "REFUNDED" ? new Date(paidAt.getTime() + 86_400_000) : null,
        voidReason: status === "REFUNDED" ? "Refunded during staging QA" : null,
        createdAt: paidAt,
        updatedAt: paidAt,
      });
    }

    const notificationType =
      status === "APPROVED"
        ? "BOOK_ORDER_APPROVED"
        : status === "SHIPPED"
          ? "BOOK_ORDER_SHIPPED"
          : status === "DECLINED"
            ? "BOOK_ORDER_DECLINED"
            : status === "REFUNDED"
              ? "BOOK_ORDER_REFUNDED"
              : null;
    if (notificationType) {
      orderNotifications.push({
        id: `seed-volume-notification-book-order-${pad(index)}`,
        userId,
        type: notificationType,
        title: `Book order ${status.toLowerCase().replaceAll("_", " ")}`,
        body: `Your bookstore order ${orderId} is ${status.toLowerCase().replaceAll("_", " ")}.`,
        href: "/profile/cart",
        sourceType: "BookOrder",
        sourceId: orderId,
        readAt: index % 4 === 0 ? createdAt : null,
        createdAt,
      });
    }
  }

  // --- Coupons, requests and usages --------------------------------------
  const coupons: Prisma.CouponCreateManyInput[] = [];
  const couponRequests: Prisma.CouponRequestCreateManyInput[] = [];
  const couponUsages: Prisma.CouponUsageCreateManyInput[] = [];
  const couponCount = Math.max(10, Math.floor(count / 5));
  for (let index = 1; index <= couponCount; index += 1) {
    const id = `seed-volume-coupon-${pad(index)}`;
    coupons.push({
      id,
      code: `VOLUME${pad(index)}`,
      type: index % 3 === 0 ? "SPECIAL" : "DEFAULT",
      percentage: [10, 15, 20, 25, 50, 100][index % 6] ?? 10,
      validFrom: dateUtc(2026, 1, 1),
      validUntil: dateUtc(2026, 12, 31),
      courseId: index % 3 === 0 && config.courses > 0 ? volumeCourseId((index % config.courses) + 1) : null,
      gender: index % 4 === 0 ? "FEMALE" : null,
      genderEnum: index % 4 === 0 ? "FEMALE" : null,
      userId: index % 3 === 0 && config.students > 0 ? volumeStudentId((index % config.students) + 1) : null,
      isActive: index % 7 !== 0,
      applyToEnrollment: index % 2 === 0,
      applyToCourse: true,
      createdAt: dateUtc(2026, 1, 1),
      updatedAt: dateUtc(2026, 1, 1),
    });
  }
  for (let index = 1; index <= count && config.students > 0 && config.courses > 0; index += 1) {
    const status = COUPON_REQUEST_STATUSES[index % COUPON_REQUEST_STATUSES.length] ?? "PENDING";
    const createdAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    couponRequests.push({
      id: `seed-volume-coupon-request-${pad(index)}`,
      userId: volumeStudentId((index % config.students) + 1),
      courseId: volumeCourseId((index % config.courses) + 1),
      reason: `Volume fee-waiver request ${index} for staging review testing.`,
      feeType: ["ENROLLMENT", "COURSE", "BOTH"][index % 3] as "ENROLLMENT" | "COURSE" | "BOTH",
      status,
      couponId: status === "APPROVED" ? `seed-volume-coupon-${pad((index % couponCount) + 1)}` : null,
      createdAt,
      updatedAt: createdAt,
    });
  }
  const usageCount = Math.min(count, Math.max(config.students, 0) * couponCount);
  for (let index = 1; index <= usageCount; index += 1) {
    const studentIndex = ((index - 1) % config.students) + 1;
    const couponIndex = (Math.floor((index - 1) / config.students) % couponCount) + 1;
    couponUsages.push({
      id: `seed-volume-coupon-usage-${pad(index)}`,
      couponId: `seed-volume-coupon-${pad(couponIndex)}`,
      userId: volumeStudentId(studentIndex),
      usedAt: dateUtc(2026, (index % 6) + 1, (index % 28) + 1),
    });
  }

  // --- Cart, devices, sessions and tokens --------------------------------
  const cartItems: Prisma.UserCartItemCreateManyInput[] = [];
  const deviceTokens: Prisma.DeviceTokenCreateManyInput[] = [];
  const refreshTokens: Prisma.ApiRefreshTokenCreateManyInput[] = [];
  const sessions: Prisma.SessionCreateManyInput[] = [];
  const accounts: Prisma.AccountCreateManyInput[] = [];
  const verificationTokens: Prisma.VerificationTokenCreateManyInput[] = [];
  const passwordResetTokens: Prisma.PasswordResetTokenCreateManyInput[] = [];
  const cartCount = Math.min(count, Math.max(config.students, 0) * Math.max(count, 0));
  for (let index = 1; index <= cartCount; index += 1) {
    const studentIndex = ((index - 1) % config.students) + 1;
    const bookIndex = (Math.floor((index - 1) / config.students) % count) + 1;
    const userId = volumeStudentId(studentIndex);
    cartItems.push({
      id: `seed-volume-cart-${pad(index)}`,
      userId,
      bookId: `seed-volume-book-${pad(bookIndex)}`,
      quantity: (index % 3) + 1,
      createdAt: dateUtc(2026, 5, (index % 28) + 1),
      updatedAt: dateUtc(2026, 5, (index % 28) + 1),
    });
    deviceTokens.push({
      id: `seed-volume-device-${pad(index)}`,
      userId,
      token: `seed-volume-device-token-${pad(index)}`,
      platform: ["android", "ios", "web"][index % 3] ?? "android",
      platformEnum: (["ANDROID", "IOS", "WEB"][index % 3] ?? "ANDROID") as "ANDROID" | "IOS" | "WEB",
      createdAt: dateUtc(2026, 5, (index % 28) + 1),
      updatedAt: dateUtc(2026, 5, (index % 28) + 1),
    });
    refreshTokens.push({
      id: `seed-volume-refresh-${pad(index)}`,
      userId,
      tokenHash: `seed-volume-refresh-hash-${pad(index)}`,
      familyId: `seed-volume-family-${pad(Math.ceil(index / 2))}`,
      expiresAt: dateUtc(2027, 1, 1),
      revokedAt: index % 10 === 0 ? dateUtc(2026, 6, 1) : null,
      createdAt: dateUtc(2026, 5, (index % 28) + 1),
    });
    sessions.push({
      sessionToken: `seed-volume-session-token-${pad(index)}`,
      userId,
      expires: dateUtc(2027, 1, 1),
    });
    accounts.push({
      userId,
      type: "oauth",
      provider: "google",
      providerAccountId: `seed-volume-google-${pad(index)}`,
    });
    verificationTokens.push({
      identifier: volumeStudentEmail((index % config.students) + 1),
      token: `seed-volume-verification-token-${pad(index)}`,
      expires: dateUtc(2027, 1, 1),
    });
    passwordResetTokens.push({
      id: `seed-volume-reset-${pad(index)}`,
      email: volumeStudentEmail((index % config.students) + 1),
      tokenHash: `seed-volume-reset-hash-${pad(index)}`,
      expiresAt: index % 2 === 0 ? dateUtc(2027, 1, 1) : dateUtc(2025, 1, 1),
      createdAt: dateUtc(2026, 5, (index % 28) + 1),
    });
  }

  // --- Email outbox -------------------------------------------------------
  const emailOutbox: Prisma.EmailOutboxCreateManyInput[] = [];
  for (let index = 1; index <= count; index += 1) {
    const sent = index % 4 !== 0;
    emailOutbox.push({
      id: `seed-volume-email-${pad(index)}`,
      to: `volume-recipient-${index}@seed.local`,
      subject: `Volume email ${index}: course update`,
      html: `<p>Auto-generated email ${index} for outbox QA.</p>`,
      text: `Auto-generated email ${index} for outbox QA.`,
      listUnsubscribeUrl: index % 5 === 0 ? "https://example.com/unsubscribe/volume" : null,
      attempts: sent ? 1 : (index % 3) + 1,
      sentAt: sent ? dateUtc(2026, 5, (index % 28) + 1) : null,
      lastError: sent ? null : "Mailbox unavailable (simulated)",
      createdAt: dateUtc(2026, 5, (index % 28) + 1),
    });
  }

  // --- Extra payment types for finance filters ---------------------------
  const extraPayments: Prisma.PaymentRecordCreateManyInput[] = [];
  const extraTypes = [
    { text: "monthly", enum: "MONTHLY" },
    { text: "quarterly", enum: "QUARTERLY" },
    { text: "half_yearly", enum: "HALF_YEARLY" },
    { text: "yearly", enum: "YEARLY" },
    { text: "one_time", enum: "ONE_TIME" },
    { text: "manual", enum: "MANUAL" },
  ] as const;
  for (let index = 1; index <= count && config.students > 0; index += 1) {
    const type = extraTypes[index % extraTypes.length] ?? extraTypes[0];
    const paidAt = dateUtc(2026, (index % 6) + 1, (index % 28) + 1);
    extraPayments.push({
      id: `seed-volume-extra-payment-${pad(index)}`,
      userId: volumeStudentId((index % config.students) + 1),
      courseId: type.enum === "MANUAL" || config.courses === 0 ? null : volumeCourseId((index % config.courses) + 1),
      amountInrPaise: 500_00 + (index % 10) * 250_00,
      paidAt,
      paymentType: type.text,
      paymentTypeEnum: type.enum,
      invoiceNumber: `VOL-EXTRA-INV-${pad(index)}`,
      description: `Volume ${type.text} payment ${index}`,
      receiptGeneratedAt: paidAt,
      receiptIncludesGst: false,
      receiptFeeAmountPaise: 500_00 + (index % 10) * 250_00,
      receiptGstAmountPaise: 0,
      createdAt: paidAt,
      updatedAt: paidAt,
    });
  }

  // --- Attendance and grades for volume courses --------------------------
  const enrollmentsByCourse = new Map<string, string[]>();
  for (const enrollment of volumeEnrollments) {
    const list = enrollmentsByCourse.get(enrollment.courseId) ?? [];
    list.push(enrollment.id);
    enrollmentsByCourse.set(enrollment.courseId, list);
  }

  const attendance: Prisma.CourseAttendanceCreateManyInput[] = [];
  const attendanceRecords: Prisma.CourseAttendanceRecordCreateManyInput[] = [];
  const grades: Prisma.CourseGradeCreateManyInput[] = [];
  const gradeRecords: Prisma.CourseGradeRecordCreateManyInput[] = [];
  const attendanceDates = [dateUtc(2026, 3, 1), dateUtc(2026, 4, 1), dateUtc(2026, 5, 1), dateUtc(2026, 6, 1)];
  for (let courseIndex = 1; courseIndex <= config.courses; courseIndex += 1) {
    const courseId = volumeCourseId(courseIndex);
    const enrollmentIds = enrollmentsByCourse.get(courseId) ?? [];
    if (enrollmentIds.length === 0) continue;

    for (const [dateIndex, date] of attendanceDates.entries()) {
      const attendanceId = `seed-volume-attendance-${pad(courseIndex)}-${dateIndex + 1}`;
      attendance.push({
        id: attendanceId,
        courseId,
        date,
        createdAt: date,
        updatedAt: date,
      });
      for (const [enrollmentIndex, enrollmentId] of enrollmentIds.entries()) {
        attendanceRecords.push({
          id: `seed-volume-attendance-record-${pad(courseIndex)}-${dateIndex + 1}-${pad(enrollmentIndex + 1)}`,
          attendanceId,
          enrollmentId,
          isPresent: (enrollmentIndex + dateIndex) % 5 !== 0,
          createdAt: date,
          updatedAt: date,
        });
      }
    }

    for (let gradeIndex = 1; gradeIndex <= 2; gradeIndex += 1) {
      const gradeId = `seed-volume-grade-${pad(courseIndex)}-${gradeIndex}`;
      const date = dateUtc(2026, gradeIndex === 1 ? 3 : 6, 15);
      grades.push({
        id: gradeId,
        courseId,
        title: gradeIndex === 1 ? "Midterm Exam" : "Final Exam",
        date,
        maxMarks: 100,
        createdAt: date,
        updatedAt: date,
      });
      for (const [enrollmentIndex, enrollmentId] of enrollmentIds.entries()) {
        const marks = 40 + ((enrollmentIndex * 7 + gradeIndex * 11) % 60);
        gradeRecords.push({
          id: `seed-volume-grade-record-${pad(courseIndex)}-${gradeIndex}-${pad(enrollmentIndex + 1)}`,
          gradeId,
          enrollmentId,
          marksObtained: marks,
          marksObtainedDecimal: marks,
          createdAt: date,
          updatedAt: date,
        });
      }
    }
  }

  // --- Generic notifications covering every type -------------------------
  const genericNotifications: Prisma.StudentNotificationCreateManyInput[] = [];
  for (let index = 1; index <= count && config.students > 0; index += 1) {
    const type = NOTIFICATION_TYPES[index % NOTIFICATION_TYPES.length] ?? "PERSONAL_MESSAGE";
    const userId = volumeStudentId((index % config.students) + 1);
    genericNotifications.push({
      id: `seed-volume-notification-generic-${pad(index)}`,
      userId,
      type,
      title: `Volume ${type.toLowerCase().replaceAll("_", " ")}`,
      body: `Auto-generated ${type} notification ${index}.`,
      href: type.startsWith("BOOK_ORDER") ? "/profile/cart" : "/profile/notifications",
      sourceType: "VolumeSeed",
      sourceId: `seed-volume-generic-${pad(index)}`,
      readAt: index % 3 === 0 ? dateUtc(2026, 6, 1) : null,
      createdAt: dateUtc(2026, (index % 6) + 1, (index % 28) + 1),
    });
  }

  await insertMany("volume expenses", expenses, (data) => prisma.expense.createMany({ data }));
  await insertMany("volume site announcements", siteAnnouncements, (data) =>
    prisma.siteAnnouncement.createMany({ data }),
  );
  await insertMany("volume announcement images", siteAnnouncementImages, (data) =>
    prisma.siteAnnouncementImage.createMany({ data }),
  );
  await insertMany("volume inspirations", inspirations, (data) =>
    prisma.dailyInspiration.createMany({ data }),
  );
  await insertMany("volume fatwas", fatwas, (data) => prisma.fatwaQuestion.createMany({ data }));
  await insertMany("volume contact inquiries", contacts, (data) =>
    prisma.contactInquiry.createMany({ data }),
  );
  await insertMany("volume course announcements", courseAnnouncements, (data) =>
    prisma.courseAnnouncement.createMany({ data }),
  );
  await insertMany("volume reviews", reviews, (data) => prisma.studentReview.createMany({ data }));
  await insertMany("volume library items", libraryItems, (data) =>
    prisma.libraryItem.createMany({ data }),
  );
  await insertMany("volume books", books, (data) => prisma.book.createMany({ data }));
  await insertMany("volume book orders", orders, (data) => prisma.bookOrder.createMany({ data }));
  await insertMany("volume book order items", orderItems, (data) =>
    prisma.bookOrderItem.createMany({ data }),
  );
  await insertMany("volume book payments", orderPayments, (data) =>
    prisma.paymentRecord.createMany({ data }),
  );
  await insertMany("volume stock movements", stockMovements, (data) =>
    prisma.bookStockMovement.createMany({ data }),
  );
  await insertMany("volume coupons", coupons, (data) => prisma.coupon.createMany({ data }));
  await insertMany("volume coupon requests", couponRequests, (data) =>
    prisma.couponRequest.createMany({ data }),
  );
  await insertMany("volume coupon usages", couponUsages, (data) =>
    prisma.couponUsage.createMany({ data }),
  );
  await insertMany("volume cart items", cartItems, (data) => prisma.userCartItem.createMany({ data }));
  await insertMany("volume device tokens", deviceTokens, (data) =>
    prisma.deviceToken.createMany({ data }),
  );
  await insertMany("volume refresh tokens", refreshTokens, (data) =>
    prisma.apiRefreshToken.createMany({ data }),
  );
  await insertMany("volume sessions", sessions, (data) => prisma.session.createMany({ data }));
  await insertMany("volume accounts", accounts, (data) => prisma.account.createMany({ data }));
  await insertMany("volume verification tokens", verificationTokens, (data) =>
    prisma.verificationToken.createMany({ data }),
  );
  await insertMany("volume password reset tokens", passwordResetTokens, (data) =>
    prisma.passwordResetToken.createMany({ data }),
  );
  await insertMany("volume email outbox", emailOutbox, (data) =>
    prisma.emailOutbox.createMany({ data }),
  );
  await insertMany("volume extra payment types", extraPayments, (data) =>
    prisma.paymentRecord.createMany({ data }),
  );
  await insertMany("volume attendance sheets", attendance, (data) =>
    prisma.courseAttendance.createMany({ data }),
  );
  await insertMany("volume attendance records", attendanceRecords, (data) =>
    prisma.courseAttendanceRecord.createMany({ data }),
  );
  await insertMany("volume grade sheets", grades, (data) => prisma.courseGrade.createMany({ data }));
  await insertMany("volume grade records", gradeRecords, (data) =>
    prisma.courseGradeRecord.createMany({ data }),
  );
  await insertMany("volume generic notifications", genericNotifications, (data) =>
    prisma.studentNotification.createMany({ data }),
  );
  await insertMany("volume order notifications", orderNotifications, (data) =>
    prisma.studentNotification.createMany({ data }),
  );
  await insertMany("volume course notifications", courseAnnouncementNotifications, (data) =>
    prisma.studentNotification.createMany({ data }),
  );
}