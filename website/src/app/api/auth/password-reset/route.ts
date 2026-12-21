import { prisma } from "@/server/db";
import { handle, ok, fail, readJson } from "@/server/http";
import { resetRequestSchema, resetConfirmSchema } from "@/lib/validation/auth";
import { sha256, newToken } from "@/server/auth/session";
import { hashPassword } from "@/server/auth/password";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";
import { TOKEN_TTL } from "@/lib/constants/users";

/**
 * POST /api/auth/password-reset — request a reset token.
 * Always answers 200 (no user enumeration). In production an email service
 * delivers the token; in this sandbox tests read it from the database.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const ip = clientIp(request.headers);
    const limit = rateLimit(`reset:${ip}`, 3, 3600);
    if (!limit.allowed) {
      return fail(429, "RATE_LIMITED", "بہت زیادہ کوششیں — بعد میں کوشش کیجیے", {
        retryAfterSec: limit.retryAfterSec,
      });
    }
    const body = resetRequestSchema.parse(await readJson(request));

    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    if (user && !user.deletedAt) {
      const token = newToken();
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: sha256(token),
          expiresAt: new Date(Date.now() + TOKEN_TTL.passwordReset * 1000),
        },
      });
      await audit({ actorId: user.id, action: "user.password.reset.requested", entityType: "User", entityId: user.id, ip });
    }
    return ok({ requested: true });
  });
}

/**
 * PUT /api/auth/password-reset — confirm with the single-use token.
 * All of the user's sessions are destroyed (rotation) after a reset.
 */
export async function PUT(request: Request) {
  return handle(async () => {
    const ip = clientIp(request.headers);
    const body = resetConfirmSchema.parse(await readJson(request));

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: sha256(body.token) },
    });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return fail(400, "INVALID_TOKEN", "ٹوکن غلط، استعمال شدہ یا مدت پار ہو چکا ہے");
    }

    const passwordHash = await hashPassword(body.password);
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);

    await audit({ actorId: record.userId, action: "user.password.reset.completed", entityType: "User", entityId: record.userId, ip });
    return ok({ reset: true });
  });
}
