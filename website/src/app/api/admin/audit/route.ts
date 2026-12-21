import { prisma } from "@/server/db";
import { handle, ok, pagination } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";

/** GET /api/admin/audit — append-only audit trail (audit.view). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "audit.view");
    const { skip, take, page } = pagination(new URL(request.url), 50);
    const [total, logs] = await Promise.all([
      prisma.auditLog.count(),
      prisma.auditLog.findMany({
        include: { actor: { select: { email: true, profile: { select: { displayName: true } } } } },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ logs, page, total, pages: Math.ceil(total / take) });
  });
}
