import type { PrismaClient } from "@prisma/client";
import { createPrismaClient } from "../utils/prisma-client";
import { seedBootstrap } from "./seed-bootstrap";
import { logDemoTableCounts, seedDemoBulk } from "./seed-demo-bulk";
import { demoContentLoginHint, seedDemoContent } from "./seed-demo-content";
import { demoNotificationsHint, seedDemoNotifications } from "./seed-demo-notifications";
import { seedDemoVolumeCore } from "./seed-demo-volume";
import { seedDemoVolumeExtras } from "./seed-demo-volume-extras";
import { generateDemoCredentials, writeDemoCredentialsFile, type DemoCredentials } from "./seed-credentials";
import { demoStudents } from "../content/demo-students";
import { demoStudentEmail } from "./seed-helpers";
import { teachers } from "../content/teachers";
import {
  getDemoAdminEmails,
  demoAdminLoginHint,
  demoDataSummaryHint,
  demoStudentLoginHint,
  demoTeacherLoginHint,
  seedDemoAdmins,
  seedDemoData,
  seedDemoTeachers,
} from "./seed-demo-data";

/**
 * The demo seed wipes every table. It may only run when BOTH guards pass:
 *  - ALLOW_DEMO_SEED=true
 *  - the DATABASE_URL host is listed in SEED_ALLOWED_DB_HOSTS (comma-separated)
 * There is no branch-based or NODE_ENV-based bypass.
 */
function assertDemoSeedAllowed() {
  if (process.env.ALLOW_DEMO_SEED !== "true") {
    console.error("Demo seed is blocked. Set ALLOW_DEMO_SEED=true to run it against a disposable database.");
    process.exit(1);
  }

  const allowedHosts = (process.env.SEED_ALLOWED_DB_HOSTS ?? "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);

  let dbHost = "";
  try {
    dbHost = new URL(process.env.DATABASE_URL ?? "").hostname.toLowerCase();
  } catch {
    console.error("Demo seed is blocked: DATABASE_URL is missing or not a valid URL.");
    process.exit(1);
  }

  if (allowedHosts.length === 0 || !allowedHosts.includes(dbHost)) {
    console.error(
      `Demo seed is blocked: database host "${dbHost}" is not listed in SEED_ALLOWED_DB_HOSTS.`,
    );
    process.exit(1);
  }
}

const prisma = createPrismaClient();

async function assertDatabaseMigrated() {
  const checks = [
    () => prisma.course.findFirst({ select: { featuredOnHomepage: true, status: true } }),
    () => prisma.paymentSettings.findFirst({ select: { id: true } }),
    () =>
      prisma.coursePaymentSubmission.findFirst({
        select: { paymentType: true, paymentReference: true },
      }),
    () =>
      prisma.enrollment.findFirst({
        select: { certificateEmailSentAt: true },
      }),
    () =>
      prisma.paymentRecord.findFirst({
        select: { receiptEmailSentAt: true, paymentType: true },
      }),
    () => prisma.expense.findFirst({ select: { category: true, teacherId: true } }),
    () => prisma.fatwaQuestion.findFirst({ select: { featuredOnHomepage: true } }),
    () => prisma.studentReview.findFirst({ select: { rating: true, status: true } }),
    () =>
      prisma.studentNotification.findFirst({
        select: { type: true, sourceId: true, readAt: true },
      }),
    () => prisma.book.findFirst({ select: { id: true } }),
  ];

  try {
    await Promise.all(checks.map((check) => check()));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("does not exist")) {
      console.error(
        "Database schema is missing or out of date. Run `npm run db:migrate` first, then `npm run db:seed:demo`.",
      );
      process.exit(1);
    }
    throw error;
  }
}

async function clearDatabase(prisma: PrismaClient) {
  console.log("Removing all current data from database...");

  // Remote (Neon) databases can take longer than Prisma's 5-second default
  // transaction timeout for this many deletes.
  await prisma.$transaction(
    async (tx) => {
      await tx.couponUsage.deleteMany();
      await tx.couponRequest.deleteMany();
      await tx.coupon.deleteMany();
      await tx.bookStockMovement.deleteMany();
      await tx.bookOrderItem.deleteMany();
      await tx.bookOrder.deleteMany();
      await tx.shippingChargeSlab.deleteMany();
      await tx.book.deleteMany();
      await tx.courseGradeRecord.deleteMany();
      await tx.courseGrade.deleteMany();
      await tx.courseAttendanceRecord.deleteMany();
      await tx.courseAttendance.deleteMany();
      await tx.libraryItem.deleteMany();
      await tx.studentReview.deleteMany();
      await tx.dailyInspiration.deleteMany();
      await tx.siteAnnouncementImage.deleteMany();
      await tx.siteAnnouncement.deleteMany();
      await tx.courseAnnouncement.deleteMany();
      await tx.expense.deleteMany();
      await tx.coursePaymentSubmission.deleteMany();
      await tx.paymentRecord.deleteMany();
      await tx.studentNotification.deleteMany();
      await tx.enrollment.deleteMany();
      await tx.course.deleteMany();
      await tx.teacher.deleteMany();
      await tx.contactInquiry.deleteMany();
      await tx.fatwaQuestion.deleteMany();
      await tx.account.deleteMany();
      await tx.session.deleteMany();
      await tx.apiRefreshToken.deleteMany();
      await tx.deviceToken.deleteMany();
      await tx.userCartItem.deleteMany();
      await tx.passwordResetToken.deleteMany();
      await tx.verificationToken.deleteMany();
      await tx.emailOutbox.deleteMany();
      await tx.user.deleteMany();
      await tx.paymentSettings.deleteMany();
    },
    { maxWait: 30_000, timeout: 180_000 },
  );

  console.log("Database cleared successfully.");
}

async function runSeedDemo(prismaClient: PrismaClient, credentials: DemoCredentials) {
  await assertDatabaseMigrated();
  await clearDatabase(prismaClient);

  await seedBootstrap(prismaClient);
  await seedDemoAdmins(prismaClient, credentials.adminPassword);
  await seedDemoTeachers(prismaClient, credentials.teacherPassword);
  await seedDemoData(prismaClient, credentials.studentPassword);
  await seedDemoContent(prismaClient);
  await seedDemoNotifications(prismaClient);
  await seedDemoBulk(prismaClient);
  const volume = await seedDemoVolumeCore(prismaClient, {
    teacher: credentials.teacherPassword,
    student: credentials.studentPassword,
  });
  await seedDemoVolumeExtras(prismaClient, volume.config, volume.activeEnrollmentIds);

  return {
    courses: await prismaClient.course.count(),
    teachers: await prismaClient.teacher.count(),
    users: await prismaClient.user.count(),
    enrollments: await prismaClient.enrollment.count(),
    books: await prismaClient.book.count(),
    fatwas: await prismaClient.fatwaQuestion.count(),
    payments: await prismaClient.paymentRecord.count(),
    expenses: await prismaClient.expense.count(),
    volume: volume.config,
  };
}

async function main() {
  assertDemoSeedAllowed();
  const credentials = generateDemoCredentials();
  const summary = await runSeedDemo(prisma, credentials);
  const credentialsFile = writeDemoCredentialsFile(credentials, {
    admins: getDemoAdminEmails(),
    teachers: teachers.map((t) => t.email),
    students: demoStudents.map((s) => demoStudentEmail(s.id)),
  });

  console.log(
    "Seeded demo data: courses, teachers, library, testimonials, logins, students, finance, contact inquiries, announcements, verse/hadith, fatwa, notifications, and bulk QA datasets.",
  );
  await logDemoTableCounts(prisma);
  console.log(demoDataSummaryHint(summary.volume));
  console.log(demoContentLoginHint());
  console.log(demoNotificationsHint());
  console.log(demoAdminLoginHint());
  console.log(demoTeacherLoginHint());
  console.log(demoStudentLoginHint());
  console.log(`Demo passwords were written to ${credentialsFile} (git-ignored). They are not printed.`);
}

if (process.argv[1]?.includes("seed-demo")) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
