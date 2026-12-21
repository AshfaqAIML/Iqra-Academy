import "server-only";
import { prisma } from "@/server/db";
import { ApiError } from "@/server/http";

/**
 * Platform learning-completion certificates (Prompt 9 §7).
 *
 * These are Academy-issued records of completed platform learning. They are
 * clearly NOT recognised institutional sanads, degrees or Ijazah, and the
 * Academy claims no accreditation it does not possess — the bilingual
 * disclaimer (certificates dictionary module, key `disclaimer`) is rendered
 * on every certificate view and the public verification page.
 *
 * Serials are unique and publicly verifiable: /verify/<serial>.
 */

type AttemptForCertificate = {
  userId: string;
  examination: {
    id: string;
    scope: string;
    curriculumProgramId: string | null;
    subjectId: string | null;
    bookId: string | null;
    titleUr: string;
  };
};

function scopeTypeFor(scope: string): "PROGRAM" | "SUBJECT" | "BOOK" | null {
  if (scope === "FINAL") return "PROGRAM";
  if (scope === "SUBJECT") return "SUBJECT";
  if (scope === "BOOK") return "BOOK";
  return null;
}

async function nextSerial(): Promise<string> {
  const year = new Date().getUTCFullYear();
  const count = await prisma.certificate.count({
    where: { issuedAt: { gte: new Date(Date.UTC(year, 0, 1)) } },
  });
  return `DNA-${year}-${String(count + 1).padStart(5, "0")}`;
}

async function createCertificate(input: {
  userId: string;
  scopeType: "PROGRAM" | "SUBJECT" | "BOOK";
  curriculumProgramId?: string | null;
  subjectId?: string | null;
  bookId?: string | null;
  examinationId?: string | null;
  titleUr: string;
  titleEn: string;
  issuedById: string;
}) {
  // Idempotent: one live certificate per (user, scope, target, examination).
  const existing = await prisma.certificate.findFirst({
    where: {
      userId: input.userId,
      scopeType: input.scopeType,
      curriculumProgramId: input.curriculumProgramId ?? null,
      subjectId: input.subjectId ?? null,
      bookId: input.bookId ?? null,
      examinationId: input.examinationId ?? null,
      revokedAt: null,
    },
  });
  if (existing) return { certificate: existing, created: false };

  const profile = await prisma.userProfile.findUnique({ where: { userId: input.userId } });
  const program = input.curriculumProgramId
    ? await prisma.curriculumProgram.findUnique({ where: { id: input.curriculumProgramId } })
    : null;

  const certificate = await prisma.certificate.create({
    data: {
      serial: await nextSerial(),
      userId: input.userId,
      scopeType: input.scopeType,
      curriculumProgramId: input.curriculumProgramId ?? null,
      subjectId: input.subjectId ?? null,
      bookId: input.bookId ?? null,
      examinationId: input.examinationId ?? null,
      titleUr: input.titleUr,
      titleEn: input.titleEn,
      studentNameUr: profile?.displayName ?? "",
      studentNameEn: profile?.displayName ?? "",
      programmeTitleUr: program?.titleUr ?? null,
      programmeTitleEn: program?.titleEn ?? null,
      issuedById: input.issuedById,
    },
  });
  return { certificate, created: true };
}

/**
 * Auto-issue on a passed, fully graded attempt when the examination's scope
 * qualifies for a certificate (FINAL → programme, SUBJECT, BOOK).
 */
export async function maybeIssueCertificateForAttempt(attempt: AttemptForCertificate) {
  const scopeType = scopeTypeFor(attempt.examination.scope);
  if (!scopeType) return null;
  const titleUr =
    scopeType === "PROGRAM"
      ? `مکمل تعلیمی پروگرام — ${attempt.examination.titleUr}`
      : attempt.examination.titleUr;
  const titleEn =
    scopeType === "PROGRAM"
      ? `Programme completion — ${attempt.examination.titleUr}`
      : attempt.examination.titleUr;
  const { certificate } = await createCertificate({
    userId: attempt.userId,
    scopeType,
    curriculumProgramId: attempt.examination.curriculumProgramId,
    subjectId: attempt.examination.subjectId,
    bookId: attempt.examination.bookId,
    examinationId: attempt.examination.id,
    titleUr,
    titleEn,
    issuedById: attempt.userId, // system-issued on the student's own pass
  });
  return certificate;
}

/** Manual issue by an authorised user (subject/book completion, etc.). */
export async function issueCertificate(input: {
  userId: string;
  scopeType: "PROGRAM" | "SUBJECT" | "BOOK";
  curriculumProgramId?: string | null;
  subjectId?: string | null;
  bookId?: string | null;
  examinationId?: string | null;
  titleUr: string;
  titleEn: string;
  issuedById: string;
}) {
  return createCertificate(input);
}

export async function revokeCertificate(certificateId: string) {
  const cert = await prisma.certificate.findUnique({ where: { id: certificateId } });
  if (!cert) throw new ApiError(404, "NOT_FOUND", "سرٹیفکیٹ موجود نہیں");
  if (cert.revokedAt) return cert;
  return prisma.certificate.update({
    where: { id: certificateId },
    data: { revokedAt: new Date() },
  });
}

/** Public verification by serial — minimal, non-sensitive fields only. */
export async function verifyCertificate(serial: string) {
  const cert = await prisma.certificate.findUnique({
    where: { serial: serial.trim().toUpperCase() },
    include: { program: true },
  });
  if (!cert) return null;
  return {
    serial: cert.serial,
    valid: cert.revokedAt === null,
    titleUr: cert.titleUr,
    titleEn: cert.titleEn,
    studentNameUr: cert.studentNameUr,
    studentNameEn: cert.studentNameEn,
    programmeTitleUr: cert.programmeTitleUr ?? cert.program?.titleUr ?? null,
    programmeTitleEn: cert.programmeTitleEn ?? cert.program?.titleEn ?? null,
    scopeType: cert.scopeType,
    issuedAt: cert.issuedAt.toISOString(),
    revokedAt: cert.revokedAt?.toISOString() ?? null,
  };
}
