import "server-only";
import { NextResponse, connection } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/server/auth/guards";
import { Prisma } from "@/generated/prisma/client";

/**
 * Structured API errors + handler wrapper. All route handlers return
 * { ok, data } or { ok: false, errorUr, code } — never a stack trace.
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    public messageUr: string,
  ) {
    super(messageUr);
    this.name = "ApiError";
  }
}

export function ok<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(
  status: number,
  code: string,
  messageUr: string,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json({ ok: false, code, errorUr: messageUr, ...extra }, { status });
}

/**
 * Wrap a route handler with uniform error mapping. `connection()` marks the
 * handler as request-time (Cache Components) BEFORE any cookie/session read —
 * its prerender rejection MUST propagate to Next (not be caught here), so it
 * is awaited outside the error-mapped chain.
 */
export async function handle(
  fn: () => Promise<NextResponse>,
): Promise<NextResponse> {
  await connection();
  return fn().catch((error: unknown) => {
    if (error instanceof ApiError) {
      return fail(error.status, error.code, error.messageUr);
    }
    if (error instanceof AuthError) {
      const status = error.code === "UNAUTHENTICATED" ? 401 : error.code === "CONFLICT" ? 409 : 403;
      return fail(status, error.code, error.message);
    }
    if (error instanceof ZodError) {
      return fail(400, "VALIDATION_ERROR", "بھیجا گیا مواد درست نہیں ہے", {
        issues: error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      });
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return fail(409, "ALREADY_EXISTS", "یہ ریکارڈ پہلے سے موجود ہے");
      }
      if (error.code === "P2025") {
        return fail(404, "NOT_FOUND", "مطلوبہ ریکارڈ موجود نہیں");
      }
      if (error.code === "P2003") {
        return fail(409, "FOREIGN_KEY_VIOLATION", "متعلقہ ریکارڈ موجود نہیں ہے");
      }
    }
    console.error("API unhandled error:", error);
    return fail(500, "INTERNAL", "سرور میں غیر متوقع خرابی پیش آئی");
  });
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new ApiError(400, "INVALID_JSON", "درست JSON بھیجیے");
  }
}

/** Pagination params for list endpoints (DATABASE_ARCHITECTURE.md §5). */
export function pagination(url: URL, defaultLimit = 20, maxLimit = 100) {
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(url.searchParams.get("limit") ?? String(defaultLimit)) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit, take: limit };
}
