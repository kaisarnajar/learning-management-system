import { hash } from "bcryptjs";
import type { Prisma, PrismaClient } from "@prisma/client";
import { getDefaultFeesForLevel } from "../services/course-pricing";

/**
 * High-volume, deterministic data for staging / QA.
 *
 * Runs after the small hand-written demo dataset. Every id is prefixed with
 * `seed-volume-`, so the two datasets never collide. Counts can be tuned with
 * environment variables; the defaults give pagination, filters, reports and
 * dashboards enough rows to be exercised realistically.
 *
 *   SEED_VOLUME_STUDENTS=1000        student accounts
 *   SEED_VOLUME_TEACHERS=50          teacher accounts + profiles
 *   SEED_VOLUME_COURSES=100          courses
 *   SEED_VOLUME_PAYMENT_MONTHS=6     monthly payments per active enrolment
 *   SEED_VOLUME_PER_TYPE=250         rows for each secondary table
 */
export type DemoVolumeConfig = {
  students: number;
  teachers: number;
  courses: number;
  paymentMonths: number;
  perType: number;
};

function envCount(raw: string | undefined, fallback: number, max = 5_000) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return fallback;
  return Math.min(Math.floor(value), max);
}

export function getDemoVolumeConfig(): DemoVolumeConfig {
  return {
    students: envCount(process.env.SEED_VOLUME_STUDENTS, 1_000),
    teachers: envCount(process.env.SEED_VOLUME_TEACHERS, 50),
    courses: envCount(process.env.SEED_VOLUME_COURSES, 100),
    paymentMonths: envCount(process.env.SEED_VOLUME_PAYMENT_MONTHS, 6, 24),
    perType: envCount(process.env.SEED_VOLUME_PER_TYPE, 250, 1_000),
  };
}

const FIRST_NAMES = [
  "Ayaan", "Bilal", "Hamza", "Ibrahim", "Yusuf", "Zain", "Maryam", "Amina",
  "Fatima", "Khadija", "Aisha", "Noor", "Ali", "Umar", "Hassan", "Hussain",
  "Sara", "Hira", "Zoya", "Rayyan", "Adeel", "Sami", "Tariq", "Imran",
];
const LAST_NAMES = [
  "Khan", "Mir", "Wani", "Bhat", "Lone", "Rather", "Dar", "Qureshi",
  "Siddiqui", "Ansari", "Malik", "Shah", "Najar", "Ganie", "Parray", "Sofi",
];
const OCCUPATIONS = [
  "STUDENT", "WORKING", "GOVERNMENT_EMPLOYEE", "SELF_EMPLOYED", "TEACHER",
  "HEALTHCARE_WORKER", "ENGINEER", "IT_PROFESSIONAL", "HOMEMAKER", "FARMER",
] as const;
const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const CATEGORIES = [
  "Quran", "Tajweed", "Hifz", "Arabic", "Islamic Studies",
  "Seerah", "Tafsir", "Fiqh", "Hadith", "Qiraat",
] as const;
const COURSE_STATUSES = [
  "PUBLISHED", "PUBLISHED", "PUBLISHED", "ONGOING", "COMPLETED",
  "ON_HOLD", "DRAFT", "COMING_SOON",
] as const;
const FEE_FREQUENCIES = [
  "MONTHLY", "MONTHLY", "MONTHLY", "EVERY_3_MONTHS", "EVERY_6_MONTHS",
  "YEARLY", "ONE_TIME",
] as const;
const ENROLLMENT_STATUSES = [
  { status: "active", statusEnum: "ACTIVE" },
  { status: "pending_approval", statusEnum: "PENDING_APPROVAL" },
  { status: "awaiting_enrollment_fee", statusEnum: "AWAITING_ENROLLMENT_FEE" },
  { status: "completed", statusEnum: "COMPLETED" },
  { status: "rejected", statusEnum: "REJECTED" },
] as const;
const PAYMENT_METHODS = [
  { text: "upi", enum: "UPI" },
  { text: "upi", enum: "UPI" },
  { text: "upi", enum: "UPI" },
  { text: "bank", enum: "BANK" },
  { text: "cash", enum: "CASH" },
  { text: "waiver", enum: "WAIVER" },
] as const;

const pad = (value: number, length = 4) => String(value).padStart(length, "0");
const volumeStudentId = (index: number) => `seed-volume-student-${pad(index)}`;
const volumeStudentEmail = (index: number) => `volume-student-${pad(index)}@seed.local`;
const volumeTeacherId = (index: number) => `seed-volume-teacher-${pad(index)}`;
const volumeTeacherUserId = (index: number) => `seed-volume-teacher-user-${pad(index)}`;
const volumeCourseId = (index: number) => `seed-volume-course-${pad(index)}`;

function dateUtc(year: number, month: number, day: number, hour = 10) {
  return new Date(Date.UTC(year, month - 1, day, hour));
}

function monthPeriod(monthIndex: number) {
  const year = 2026 + Math.floor(monthIndex / 12);
  const month = (monthIndex % 12) + 1;
  return { year, month, key: `${year}-${String(month).padStart(2, "0")}` };
}

async function insertMany<T>(label: string, rows: T[], insert: (chunk: T[]) => Promise<unknown>) {
  const chunkSize = 1_000;
  for (let start = 0; start < rows.length; start += chunkSize) {
    await insert(rows.slice(start, start + chunkSize));
  }
  if (rows.length > 0) console.log(`  ${label}: ${rows.length}`);
}

function pickEnrollmentStatus(studentIndex: number, slot: number) {
  const roll = (studentIndex * 3 + slot) % 20;
  if (roll < 13) return ENROLLMENT_STATUSES[0];
  if (roll < 15) return ENROLLMENT_STATUSES[1];
  if (roll < 17) return ENROLLMENT_STATUSES[2];
  if (roll < 19) return ENROLLMENT_STATUSES[3];
  return ENROLLMENT_STATUSES[4];
}

function pickPaymentMethod(index: number) {
  return PAYMENT_METHODS[index % PAYMENT_METHODS.length] ?? PAYMENT_METHODS[0];
}

/**
 * Core volume: teacher/student accounts, courses, enrolments and the linked
 * payment submissions + records. Returns the ids other volume seeders need.
 */
export async function seedDemoVolumeCore(prisma: PrismaClient, passwords: { teacher: string; student: string }) {
  const config = getDemoVolumeConfig();
  console.log(
    `Seeding volume data: ${config.students} students, ${config.teachers} teachers, ${config.courses} courses…`,
  );

  const teacherPasswordHash = await hash(passwords.teacher, 12);
  const studentPasswordHash = await hash(passwords.student, 12);

  const teacherUsers: Prisma.UserCreateManyInput[] = [];
  const teacherProfiles: Prisma.TeacherCreateManyInput[] = [];
  for (let index = 1; index <= config.teachers; index += 1) {
    const id = volumeTeacherId(index);
    const userId = volumeTeacherUserId(index);
    const first = FIRST_NAMES[index % FIRST_NAMES.length];
    const last = LAST_NAMES[(index * 3) % LAST_NAMES.length];
    const name = `${index % 3 === 0 ? "Ustadha" : "Moulana"} ${first} ${last}`;
    teacherUsers.push({
      id: userId,
      email: `volume-teacher-${pad(index)}@seed.local`,
      name,
      password: teacherPasswordHash,
      emailVerified: dateUtc(2025, 1, 1),
      gender: index % 3 === 0 ? "FEMALE" : "MALE",
      createdAt: dateUtc(2025, 1, 1),
      updatedAt: dateUtc(2025, 1, 1),
    });
    teacherProfiles.push({
      id,
      userId,
      name,
      email: `volume-teacher-${pad(index)}@seed.local`,
      specialization: `${CATEGORIES[index % CATEGORIES.length]} instruction`,
      bio: `Generated teacher profile ${index} for staging QA and dashboard testing.`,
      initials: `${first?.[0] ?? "T"}${last?.[0] ?? "T"}`,
      published: index % 11 !== 0,
      createdAt: dateUtc(2025, 1, 1),
      updatedAt: dateUtc(2025, 1, 1),
    });
  }

  const courses: Prisma.CourseCreateManyInput[] = [];
  const courseMeta: { id: string; priceInrPaise: number; monthlyFeeInrPaise: number; title: string }[] = [];
  for (let index = 1; index <= config.courses; index += 1) {
    const id = volumeCourseId(index);
    const level = LEVELS[index % LEVELS.length] ?? "Beginner";
    const category = CATEGORIES[index % CATEGORIES.length] ?? "Quran";
    const monthlyFeeInrPaise = getDefaultFeesForLevel(level).monthlyFeePaise;
    const priceInrPaise = index % 9 === 0 ? 0 : 9_900 + (index % 5) * 5_000;
    const title = `${category} ${level} Batch ${pad(index)}`;
    const status = COURSE_STATUSES[index % COURSE_STATUSES.length] ?? "PUBLISHED";
    courses.push({
      id,
      title,
      description: `Auto-generated ${category} course ${index} for staging filters, search, enrolment and reporting tests.`,
      startDate: index % 4 === 0 ? "Ongoing" : `2026-${String((index % 12) + 1).padStart(2, "0")}-01`,
      duration: `${3 + (index % 9)} months`,
      level,
      category,
      priceInrPaise,
      monthlyFeeInrPaise,
      feeFrequency: FEE_FREQUENCIES[index % FEE_FREQUENCIES.length] ?? "MONTHLY",
      teacherId: config.teachers > 0 ? volumeTeacherId((index % config.teachers) + 1) : null,
      status,
      featuredOnHomepage: index <= 8,
      featuredAt: index <= 8 ? dateUtc(2026, 1, index) : null,
      createdAt: dateUtc(2025, 11, (index % 28) + 1),
      updatedAt: dateUtc(2026, 1, (index % 28) + 1),
    });
    courseMeta.push({ id, priceInrPaise, monthlyFeeInrPaise, title });
  }

  const students: Prisma.UserCreateManyInput[] = [];
  for (let index = 1; index <= config.students; index += 1) {
    const first = FIRST_NAMES[(index * 5) % FIRST_NAMES.length];
    const last = LAST_NAMES[(index * 7) % LAST_NAMES.length];
    students.push({
      id: volumeStudentId(index),
      email: volumeStudentEmail(index),
      name: `${first} ${last}`,
      fatherName: `${FIRST_NAMES[(index * 3) % FIRST_NAMES.length]} ${last}`,
      dateOfBirth: dateUtc(1985 + (index % 25), (index % 12) + 1, (index % 28) + 1),
      occupation: OCCUPATIONS[index % OCCUPATIONS.length] ?? "STUDENT",
      gender: index % 4 === 0 ? "FEMALE" : "MALE",
      address: `${1 + (index % 200)}, ${["Srinagar", "Baramulla", "Anantnag", "Pulwama", "Budgam"][index % 5]}, J&K`,
      whatsapp: `9199${String(1_000_000 + index).padStart(8, "0")}`,
      registrationNumber: `DQ-2026-V${pad(index)}`,
      password: studentPasswordHash,
      emailVerified: dateUtc(2026, 1, (index % 28) + 1),
      policiesAcceptedAt: dateUtc(2026, 1, (index % 28) + 1),
      policiesAcceptedVersion: "1",
      createdAt: dateUtc(2026, 1, (index % 28) + 1),
      updatedAt: dateUtc(2026, 1, (index % 28) + 1),
    });
  }

  const enrollments: Prisma.EnrollmentCreateManyInput[] = [];
  const paymentRecords: Prisma.PaymentRecordCreateManyInput[] = [];
  const submissions: Prisma.CoursePaymentSubmissionCreateManyInput[] = [];
  const notifications: Prisma.StudentNotificationCreateManyInput[] = [];
  const activeEnrollmentIds: string[] = [];
  const rollByCourse = new Map<string, number>();
  let enrollmentCounter = 0;
  let paymentCounter = 0;

  for (let studentIndex = 1; studentIndex <= config.students; studentIndex += 1) {
    const userId = volumeStudentId(studentIndex);
    const slots = [0];
    if (studentIndex % 2 === 0) slots.push(1);
    if (studentIndex % 5 === 0) slots.push(2);

    const usedCourseIndexes = new Set<number>();
    for (const slot of slots) {
      if (config.courses === 0 || usedCourseIndexes.size >= config.courses) break;
      let courseIndex = ((studentIndex * (slot === 0 ? 7 : slot === 1 ? 13 : 17) + slot * 5) % config.courses) + 1;
      while (usedCourseIndexes.has(courseIndex)) {
        courseIndex = (courseIndex % config.courses) + 1;
      }
      usedCourseIndexes.add(courseIndex);

      const course = courseMeta[courseIndex - 1];
      if (!course) continue;
      const status = pickEnrollmentStatus(studentIndex, slot);
      enrollmentCounter += 1;
      const enrollmentId = `seed-volume-enrollment-${pad(enrollmentCounter, 6)}`;
      const createdAt = dateUtc(2026, 1 + (studentIndex % 5), (studentIndex % 28) + 1);
      const rollNumber = rollByCourse.get(course.id) ?? 0;
      const isActive = status.statusEnum === "ACTIVE" || status.statusEnum === "COMPLETED";

      if (isActive) {
        rollByCourse.set(course.id, rollNumber + 1);
        activeEnrollmentIds.push(enrollmentId);
      }

      enrollments.push({
        id: enrollmentId,
        userId,
        courseId: course.id,
        status: status.status,
        statusEnum: status.statusEnum,
        rollNumber: isActive ? rollNumber + 1 : null,
        certificateNumber:
          status.statusEnum === "COMPLETED" ? `VOL-CERT-2026-${pad(enrollmentCounter, 6)}` : null,
        certificateGeneratedAt:
          status.statusEnum === "COMPLETED" ? dateUtc(2026, 6, (studentIndex % 28) + 1) : null,
        certificateType: status.statusEnum === "COMPLETED" ? "COMPLETION" : null,
        certificateTypeEnum: status.statusEnum === "COMPLETED" ? "COMPLETION" : null,
        certificateGrade: status.statusEnum === "COMPLETED" ? 70 + (studentIndex % 30) : null,
        completedAt:
          status.statusEnum === "COMPLETED" ? dateUtc(2026, 6, (studentIndex % 28) + 1) : null,
        rejectedAt: status.statusEnum === "REJECTED" ? dateUtc(2026, 3, (studentIndex % 28) + 1) : null,
        createdAt,
        updatedAt: createdAt,
      });

      if (status.statusEnum === "ACTIVE" || status.statusEnum === "COMPLETED") {
        notifications.push({
          id: `seed-volume-notification-enrollment-${pad(enrollmentCounter, 6)}`,
          userId,
          type: "ENROLLMENT_APPROVED",
          title: `Enrolment approved — ${course.title}`,
          body: "Your enrolment is active. You can now access the course.",
          href: "/profile/courses",
          sourceType: "Enrollment",
          sourceId: enrollmentId,
          readAt: studentIndex % 3 === 0 ? dateUtc(2026, 2, 2) : null,
          createdAt,
        });
      } else if (status.statusEnum === "REJECTED") {
        notifications.push({
          id: `seed-volume-notification-enrollment-${pad(enrollmentCounter, 6)}`,
          userId,
          type: "ENROLLMENT_REJECTED",
          title: `Enrolment update — ${course.title}`,
          body: "Your enrolment request was not approved.",
          href: "/profile/courses",
          sourceType: "Enrollment",
          sourceId: enrollmentId,
          createdAt,
        });
      }

      const paymentSpecs: {
        kind: "enrollment" | "monthly";
        amount: number;
        status: "approved" | "pending_verification" | "declined";
        paidAt: Date;
        label: string;
        periodKey: string;
        paymentType: string;
        paymentTypeEnum: "ENROLLMENT" | "MONTHLY";
      }[] = [];

      if (course.priceInrPaise > 0) {
        const enrollmentPaymentStatus =
          status.statusEnum === "AWAITING_ENROLLMENT_FEE"
            ? "pending_verification"
            : status.statusEnum === "REJECTED"
              ? "declined"
              : status.statusEnum === "PENDING_APPROVAL"
                ? "pending_verification"
                : "approved";
        paymentSpecs.push({
          kind: "enrollment",
          amount: course.priceInrPaise,
          status: enrollmentPaymentStatus,
          paidAt: new Date(createdAt.getTime() + 86_400_000),
          label: `Enrolment fee — ${course.title}`,
          periodKey: "ONE_TIME",
          paymentType: "enrollment",
          paymentTypeEnum: "ENROLLMENT",
        });
      }

      if (status.statusEnum === "ACTIVE" || status.statusEnum === "COMPLETED") {
        for (let monthIndex = 0; monthIndex < config.paymentMonths; monthIndex += 1) {
          const period = monthPeriod(monthIndex);
          const roll = (studentIndex + slot + monthIndex) % 10;
          paymentSpecs.push({
            kind: "monthly",
            amount: course.monthlyFeeInrPaise,
            status: roll < 7 ? "approved" : roll < 9 ? "pending_verification" : "declined",
            paidAt: dateUtc(period.year, period.month, 5 + (studentIndex % 20)),
            label: `${period.key} monthly fee — ${course.title}`,
            periodKey: `MONTHLY:${period.key}`,
            paymentType: "monthly",
            paymentTypeEnum: "MONTHLY",
          });
        }
      }

      for (const spec of paymentSpecs) {
        paymentCounter += 1;
        const paymentId = `seed-volume-payment-${pad(paymentCounter, 7)}`;
        const submissionId = `seed-volume-submission-${pad(paymentCounter, 7)}`;
        const method = pickPaymentMethod(paymentCounter);
        const approved = spec.status === "approved";
        const paymentRecordId = approved ? paymentId : null;

        if (approved) {
          paymentRecords.push({
            id: paymentId,
            userId,
            courseId: course.id,
            amountInrPaise: spec.amount,
            paidAt: spec.paidAt,
            paymentType: spec.paymentType,
            paymentTypeEnum: spec.paymentTypeEnum,
            invoiceNumber: `VOL-INV-${pad(paymentCounter, 7)}`,
            description: spec.label,
            receiptGeneratedAt: spec.paidAt,
            receiptIncludesGst: false,
            receiptFeeAmountPaise: spec.amount,
            receiptGstAmountPaise: 0,
            createdAt: spec.paidAt,
            updatedAt: spec.paidAt,
          });
          notifications.push({
            id: `seed-volume-notification-payment-${pad(paymentCounter, 7)}`,
            userId,
            type: "PAYMENT_APPROVED",
            title: "Payment approved",
            body: `${spec.label} has been approved.`,
            href: "/profile/courses",
            sourceType: "PaymentRecord",
            sourceId: paymentId,
            readAt: paymentCounter % 4 === 0 ? spec.paidAt : null,
            createdAt: spec.paidAt,
          });
        }

        submissions.push({
          id: submissionId,
          userId,
          courseId: course.id,
          paymentType: spec.paymentType,
          paymentTypeEnum: spec.paymentTypeEnum,
          label: spec.label,
          amountInrPaise: spec.amount,
          status: spec.status,
          statusEnum:
            spec.status === "approved"
              ? "APPROVED"
              : spec.status === "declined"
                ? "DECLINED"
                : "PENDING_VERIFICATION",
          paymentMethod: method.text,
          paymentMethodEnum: method.enum,
          upiTransactionId: method.enum === "UPI" ? `VOLUPI${pad(paymentCounter, 9)}` : null,
          paymentReference: `seed-volume-ref-${pad(paymentCounter, 9)}`,
          paymentRecordId,
          periodKey: spec.periodKey,
          baseFeePaise: spec.amount,
          createdAt: spec.paidAt,
          updatedAt: spec.paidAt,
        });
      }
    }
  }

  await insertMany("volume teacher users", teacherUsers, (data) => prisma.user.createMany({ data }));
  await insertMany("volume teacher profiles", teacherProfiles, (data) => prisma.teacher.createMany({ data }));
  await insertMany("volume courses", courses, (data) => prisma.course.createMany({ data }));
  await insertMany("volume students", students, (data) => prisma.user.createMany({ data }));
  await insertMany("volume enrolments", enrollments, (data) => prisma.enrollment.createMany({ data }));
  await insertMany("volume payment records", paymentRecords, (data) => prisma.paymentRecord.createMany({ data }));
  await insertMany("volume payment submissions", submissions, (data) =>
    prisma.coursePaymentSubmission.createMany({ data }),
  );
  await insertMany("volume notifications", notifications, (data) =>
    prisma.studentNotification.createMany({ data }),
  );

  return { config, courseMeta, activeEnrollmentIds };
}