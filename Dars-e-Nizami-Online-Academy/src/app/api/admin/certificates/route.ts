import { handle, ok, readJson } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";
import {
  certificateIssueSchema,
  certificateRevokeSchema,
} from "@/lib/validation/assessment";
import {
  issueCertificate,
  revokeCertificate,
} from "@/server/services/certificates";

/**
 * POST /api/admin/certificates — issue a platform learning-completion
 * certificate (exam.grade). Academy-issued records only — never claimed as
 * recognised sanads, degrees or Ijazah (disclaimer on every certificate view).
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.grade");
    const body = certificateIssueSchema.parse(await readJson(request));

    const { certificate, created } = await issueCertificate({
      userId: body.userId,
      scopeType: body.scopeType,
      curriculumProgramId: body.curriculumProgramId ?? null,
      subjectId: body.subjectId ?? null,
      bookId: body.bookId ?? null,
      examinationId: body.examinationId ?? null,
      titleUr: body.titleUr,
      titleEn: body.titleEn,
      issuedById: user.id,
    });

    await audit({
      actorId: user.id,
      action: created ? "certificate.issue" : "certificate.issue.skipped_existing",
      entityType: "Certificate",
      entityId: certificate.id,
      detail: { scopeType: body.scopeType, serial: certificate.serial },
      ip: clientIp(request.headers),
    });

    return ok({ certificate, created }, { status: created ? 201 : 200 });
  });
}

/** PATCH /api/admin/certificates — revoke a certificate (exam.grade). */
export async function PATCH(request: Request) {
  return handle(async () => {
    const user = await requirePermission(await currentUser(), "exam.grade");
    const body = certificateRevokeSchema.parse(await readJson(request));

    const certificate = await revokeCertificate(body.certificateId);

    await audit({
      actorId: user.id,
      action: "certificate.revoke",
      entityType: "Certificate",
      entityId: certificate.id,
      detail: { serial: certificate.serial },
      ip: clientIp(request.headers),
    });

    return ok({ certificate });
  });
}
