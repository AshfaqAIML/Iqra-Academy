import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { handle, ok, fail, readJson, ApiError } from "@/server/http";
import { registerSchema } from "@/lib/validation/auth";
import { hashPassword } from "@/server/auth/password";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/server/auth/session";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";

/** POST /api/auth/register — self-service registration (students by default). */
export async function POST(request: Request) {
  return handle(async () => {
    const ip = clientIp(request.headers);
    const limit = rateLimit(`register:${ip}`, 5, 600);
    if (!limit.allowed) {
      return fail(429, "RATE_LIMITED", "بہت زیادہ کوششیں — تھوڑی دیر بعد کوشش کیجیے", {
        retryAfterSec: limit.retryAfterSec,
      });
    }

    const body = registerSchema.parse(await readJson(request));

    const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (existing) {
      throw new ApiError(409, "EMAIL_TAKEN", "یہ ای میل پہلے سے رجسٹرڈ ہے");
    }

    const passwordHash = await hashPassword(body.password);
    const studentRole = await prisma.role.findUnique({ where: { key: "STUDENT" } });
    if (!studentRole) {
      throw new ApiError(500, "SEED_MISSING", "کرداروں کا ڈیٹا موجود نہیں — seed چلائیں");
    }

    // Prompt 8 §1–2: optional programme + academic starting level at signup.
    if (body.initialEnrollment) {
      const program = await prisma.curriculumProgram.findFirst({
        where: { id: body.initialEnrollment.curriculumProgramId, deletedAt: null },
      });
      if (!program) throw new ApiError(404, "NOT_FOUND", "پروگرام موجود نہیں");
      if (body.initialEnrollment.startYearNumber > program.durationYears) {
        throw new ApiError(400, "YEAR_OUT_OF_RANGE", "یہ سال اس پروگرام میں موجود نہیں");
      }
    }

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: body.email.toLowerCase(),
          passwordHash,
          profile: {
            create: {
              displayName: body.displayName,
              preferredLanguage: body.preferredLanguage ?? "ur",
            },
          },
          ...(body.studyPreferencesUr || body.initialEnrollment
            ? {
                studentProfile: {
                  create: {
                    ...(body.studyPreferencesUr ? { studyPreferencesUr: body.studyPreferencesUr } : {}),
                    ...(body.initialEnrollment
                      ? { defaultProgramId: body.initialEnrollment.curriculumProgramId }
                      : {}),
                  },
                },
              }
            : {}),
          roles: { create: { roleId: studentRole.id } },
        },
        include: { profile: true, roles: { include: { role: true } } },
      });
      if (body.initialEnrollment) {
        await tx.enrollment.create({
          data: {
            userId: created.id,
            curriculumProgramId: body.initialEnrollment.curriculumProgramId,
            startYearNumber: body.initialEnrollment.startYearNumber,
          },
        });
      }
      return created;
    });

    await audit({
      actorId: user.id,
      action: "user.register",
      entityType: "User",
      entityId: user.id,
      ip,
    });

    const token = await createSession(user.id, { ip, userAgent: request.headers.get("user-agent") ?? undefined });
    const response: NextResponse = ok({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.profile?.displayName ?? user.email,
        emailVerified: Boolean(user.emailVerifiedAt),
        roles: user.roles.map((r) => r.role.key),
      },
    }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  });
}
