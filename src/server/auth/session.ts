import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/server/db";
import { TOKEN_TTL } from "@/lib/constants/users";

/**
 * Database-backed sessions with rotation (TECHNICAL_ARCHITECTURE §7):
 * - The cookie carries an opaque random token; only its SHA-256 is stored.
 * - Sessions are looked up with the user and her roles in one query.
 * - A session idles out by expiry; logout deletes the row.
 */

export const SESSION_COOKIE = "dna_session";

export interface SessionUser {
  id: string;
  email: string;
  status: string;
  emailVerifiedAt: Date | null;
  displayName: string;
  roles: string[];
  permissions: string[];
}

export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

export async function createSession(
  userId: string,
  meta: { ip?: string; userAgent?: string; rotatedFromId?: string } = {},
): Promise<string> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + TOKEN_TTL.session * 1000);
  await prisma.session.create({
    data: {
      userId,
      tokenHash: sha256(token),
      expiresAt,
      ip: meta.ip,
      userAgent: meta.userAgent,
      rotatedFromId: meta.rotatedFromId,
    },
  });
  return token;
}

export async function getSessionUser(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: {
      user: {
        include: {
          profile: true,
          roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
        },
      },
    },
  });
  if (!session) return null;
  if (session.expiresAt < new Date()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }
  if (session.user.status !== "ACTIVE" || session.user.deletedAt) return null;

  const roles = session.user.roles.map((r) => r.role.key);
  const permissions = [
    ...new Set(
      session.user.roles.flatMap((r) => r.role.permissions.map((p) => p.permission.key)),
    ),
  ];
  return {
    id: session.user.id,
    email: session.user.email,
    status: session.user.status,
    emailVerifiedAt: session.user.emailVerifiedAt,
    displayName: session.user.profile?.displayName ?? session.user.email,
    roles,
    permissions,
  };
}

/** Delete the current session row (logout). */
export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
}

/** Read the session cookie server-side (server components, route handlers). */
export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  return getSessionUser(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_TTL.session,
  };
}

/** Constant-time token comparison helper (timing-safe utilities). */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}
