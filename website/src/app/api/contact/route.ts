import { prisma } from "@/server/db";
import { handle, ok, readJson, fail } from "@/server/http";
import { contactSchema } from "@/lib/validation/contact";
import { rateLimit, clientIp } from "@/server/rate-limit";
import { audit } from "@/server/audit";

/**
 * POST /api/contact — public contact form (Prompt 4 §3). Stored for staff
 * review; rate-limited; never exposes any message publicly.
 */
export async function POST(request: Request) {
  return handle(async () => {
    const ip = clientIp(request.headers);
    const limit = rateLimit(`contact:${ip}`, 3, 3600);
    if (!limit.allowed) {
      return fail(429, "RATE_LIMITED", "بہت زیادہ پیغام — ایک گھنٹے بعد کوشش کیجیے", {
        retryAfterSec: limit.retryAfterSec,
      });
    }

    const body = contactSchema.parse(await readJson(request));

    const message = await prisma.contactMessage.create({
      data: {
        name: body.name,
        email: body.email.toLowerCase(),
        topic: body.topic,
        subjectUr: body.subjectUr,
        bodyUr: body.bodyUr,
        ip,
      },
    });

    await audit({
      action: "contact.message.create",
      entityType: "ContactMessage",
      entityId: message.id,
      detail: { topic: body.topic },
      ip,
    });

    return ok({ received: true, reference: message.id.slice(-8) }, { status: 201 });
  });
}
