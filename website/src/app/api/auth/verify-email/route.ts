import { prisma } from "@/server/db";
import { handle, ok, fail } from "@/server/http";
import { sha256, newToken } from "@/server/auth/session";
import { currentUser } from "@/server/auth/session";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { TOKEN_TTL } from "@/lib/constants/users";

/**
 * Email verification (where configured): POST /api/auth/verify-email issues a
 * 48-hour single-use token for the signed-in user; PUT confirms it. Delivery
 * is an email service in production; the sandbox reads the token from the DB.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const user = await currentUser();
    if (!user) return fail(401, "UNAUTHENTICATED", "داخل ہونا ضروری ہے");
    if (user.emailVerifiedAt) return ok({ alreadyVerified: true });

    const ip = clientIp(request.headers);
    if (!rateLimit(`verify:${user.id}:${ip}`, 3, 3600).allowed) {
      return fail(429, "RATE_LIMITED", "بہت زیادہ کوششیں — بعد میں کوشش کیجیے");
    }

    const token = newToken();
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + TOKEN_TTL.emailVerification * 1000),
      },
    });
    return ok({ requested: true });
  });
}

export async function PUT(request: Request) {
  return handle(async () => {
    const url = new URL(request.url);
    const token = url.searchParams.get("token");
    if (!token) return fail(400, "INVALID_TOKEN", "ٹوکن درست نہیں");

    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash: sha256(token) },
    });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return fail(400, "INVALID_TOKEN", "ٹوکن غلط، استعمال شدہ یا مدت پار ہو چکا ہے");
    }

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
      prisma.emailVerificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    ]);
    return ok({ verified: true });
  });
}
