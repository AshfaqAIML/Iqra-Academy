import { prisma } from "@/server/db";
import { handle, ok, readJson, pagination, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { grantRoleSchema, userStatusSchema } from "@/lib/validation/auth";
import { audit } from "@/server/audit";
import { clientIp } from "@/server/rate-limit";

/** GET /api/admin/users — list users (users.view). */
export async function GET(request: Request) {
  return handle(async () => {
    await requirePermission(await currentUser(), "users.view");
    const { skip, take, page } = pagination(new URL(request.url));
    const [total, users] = await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.findMany({
        where: { deletedAt: null },
        select: {
          id: true,
          email: true,
          status: true,
          emailVerifiedAt: true,
          createdAt: true,
          profile: { select: { displayName: true } },
          roles: { include: { role: true } },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take,
      }),
    ]);
    return ok({ users, page, total, pages: Math.ceil(total / take) });
  });
}

/** PUT /api/admin/users — grant a role (users.manage). */
export async function PUT(request: Request) {
  return handle(async () => {
    const admin = await requirePermission(await currentUser(), "users.manage");
    const body = grantRoleSchema.parse(await readJson(request));

    const target = await prisma.user.findFirst({ where: { id: body.userId, deletedAt: null } });
    if (!target) throw new ApiError(404, "NOT_FOUND", "صارف موجود نہیں");
    const role = await prisma.role.findUnique({ where: { key: body.roleKey } });
    if (!role) throw new ApiError(404, "NOT_FOUND", "کردار موجود نہیں");

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: body.userId, roleId: role.id } },
      create: { userId: body.userId, roleId: role.id, grantedById: admin.id },
      update: {},
    });

    await audit({
      actorId: admin.id,
      action: "user.role.grant",
      entityType: "User",
      entityId: body.userId,
      detail: { roleKey: body.roleKey },
      ip: clientIp(request.headers),
    });
    return ok({ granted: true, roleKey: body.roleKey });
  });
}

/** POST /api/admin/users — change account status (users.manage). */
export async function POST(request: Request) {
  return handle(async () => {
    const admin = await requirePermission(await currentUser(), "users.manage");
    const body = userStatusSchema.parse(await readJson(request));

    if (body.userId === admin.id && body.status !== "ACTIVE") {
      throw new ApiError(400, "SELF_LOCKOUT", "اپنا ہی اکاؤنٹ معطل نہیں کیا جا سکتا");
    }

    const target = await prisma.user.findFirst({ where: { id: body.userId, deletedAt: null } });
    if (!target) throw new ApiError(404, "NOT_FOUND", "صارف موجود نہیں");

    await prisma.$transaction([
      prisma.user.update({ where: { id: body.userId }, data: { status: body.status } }),
      // suspension kills all sessions immediately
      ...(body.status !== "ACTIVE"
        ? [prisma.session.deleteMany({ where: { userId: body.userId } })]
        : []),
    ]);

    await audit({
      actorId: admin.id,
      action: "user.status.change",
      entityType: "User",
      entityId: body.userId,
      detail: { status: body.status },
      ip: clientIp(request.headers),
    });
    return ok({ status: body.status });
  });
}
