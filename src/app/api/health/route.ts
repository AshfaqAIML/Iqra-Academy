import { prisma } from "@/server/db";
import { handle, ok, fail } from "@/server/http";

/** GET /api/health — liveness + database connectivity probe. */
export async function GET() {
  return handle(async () => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return ok({ status: "healthy", database: "up" });
    } catch {
      return fail(503, "DB_DOWN", "ڈیٹابیس سے رابطہ نہیں ہو سکا");
    }
  });
}
