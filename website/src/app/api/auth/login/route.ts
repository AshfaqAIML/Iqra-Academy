import { NextResponse } from "next/server";
import { prisma } from "@/server/db";
import { handle, ok, fail, readJson } from "@/server/http";
import { loginSchema } from "@/lib/validation/auth";
import { verifyPassword } from "@/server/auth/password";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/server/auth/session";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";

/** POST /api/auth/login — session login (generic errors, no user enumeration). */
export async function POST(request: Request) {
  return handle(async () => {
    const ip = clientIp(request.headers);
    const limit = rateLimit(`login:${ip}`, 10, 600);
    if (!limit.allowed) {
      return fail(429, "RATE_LIMITED", "بہت زیادہ کوششیں — تھوڑی دیر بعد کوشش کیجیے", {
        retryAfterSec: limit.retryAfterSec,
      });
    }

    const body = loginSchema.parse(await readJson(request));
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
      include: {
        profile: true,
        roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
      },
    });

    const invalid = fail(401, "INVALID_CREDENTIALS", "ای میل یا پاس ورڈ درست نہیں");
    if (!user || user.deletedAt) return invalid;

    const valid = await verifyPassword(user.passwordHash, body.password);
    if (!valid) {
      await audit({ action: "user.login.failed", entityType: "User", entityId: user.id, ip });
      return invalid;
    }
    if (user.status !== "ACTIVE") {
      return fail(403, "ACCOUNT_SUSPENDED", "آپ کا اکاؤنٹ معطل ہے — منتظم سے رابطہ کیجیے");
    }

    const token = await createSession(user.id, { ip, userAgent: request.headers.get("user-agent") ?? undefined });
    await audit({ actorId: user.id, action: "user.login", entityType: "User", entityId: user.id, ip });

    const permissions = [...new Set(user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.key)))];
    // §6 — the account's preferred interface language travels with the
    // response so the client can land the user in their own locale.
    const preferredLanguage = user.profile?.preferredLanguage ?? null;
    const response: NextResponse = ok({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.profile?.displayName ?? user.email,
        emailVerified: Boolean(user.emailVerifiedAt),
        roles: user.roles.map((r) => r.role.key),
        permissions,
        preferredLanguage,
      },
    });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    // §6 — restore the preferred locale on the next visit as well.
    if (preferredLanguage) {
      response.cookies.set("NEXT_LOCALE", preferredLanguage, {
        path: "/",
        maxAge: 31536000,
        sameSite: "lax",
      });
    }
    return response;
  });
}
