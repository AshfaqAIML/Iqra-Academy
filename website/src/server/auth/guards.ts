import "server-only";
import type { SessionUser } from "./session";

/**
 * Server-side authorization guards (Prompt 3 §3: "secure authorization checks
 * on the server, not just frontend role conditions"). Every admin API route
 * passes through requirePermission; every student-owned route passes through
 * ownership checks in the service layer.
 */
export class AuthError extends Error {
  constructor(
    public code: "UNAUTHENTICATED" | "FORBIDDEN" | "CONFLICT",
    messageUr: string,
  ) {
    super(messageUr);
    this.name = "AuthError";
  }
}

export async function requireUser(user: SessionUser | null): Promise<SessionUser> {
  if (!user) {
    throw new AuthError("UNAUTHENTICATED", "اس عمل کے لیے داخل ہونا ضروری ہے");
  }
  return user;
}

export async function requirePermission(
  user: SessionUser | null,
  permission: string,
): Promise<SessionUser> {
  if (!user) {
    throw new AuthError("UNAUTHENTICATED", "اس عمل کے لیے داخل ہونا ضروری ہے");
  }
  if (!user.permissions.includes(permission)) {
    throw new AuthError("FORBIDDEN", "اس عمل کی اجازت آپ کے پاس نہیں ہے");
  }
  return user;
}

export async function requireRole(
  user: SessionUser | null,
  role: string,
): Promise<SessionUser> {
  if (!user) {
    throw new AuthError("UNAUTHENTICATED", "اس عمل کے لیے داخل ہونا ضروری ہے");
  }
  if (!user.roles.includes(role)) {
    throw new AuthError("FORBIDDEN", "یہ عمل صرف مخصوص کردار کے لیے ہے");
  }
  return user;
}

export function hasPermission(user: SessionUser | null, permission: string): boolean {
  return user?.permissions.includes(permission) ?? false;
}
