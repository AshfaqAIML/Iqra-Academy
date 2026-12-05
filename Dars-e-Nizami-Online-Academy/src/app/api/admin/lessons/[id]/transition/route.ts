import { handle, ok, readJson, ApiError } from "@/server/http";
import { requirePermission } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { publicationTransitionSchema } from "@/lib/validation/content";
import { transitionLessonStatus } from "@/server/services/publish";
import { clientIp } from "@/server/rate-limit";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/admin/lessons/[id]/transition — publication state machine.
 * Moving TO `PUBLISHED` requires `lesson.publish`; every other transition
 * requires `lesson.update`. Legal transitions only (DB doc §4).
 */
export async function POST(request: Request, { params }: Params) {
  return handle(async () => {
    const { id } = await params;
    const body = publicationTransitionSchema.parse(await readJson(request));
    const needed = body.toStatus === "PUBLISHED" ? "lesson.publish" : "lesson.update";
    const user = await requirePermission(await currentUser(), needed);

    const result = await transitionLessonStatus({
      lessonId: id,
      toStatus: body.toStatus,
      actorId: user.id,
      noteUr: body.noteUr,
      ip: clientIp(request.headers),
    });

    if (!result) throw new ApiError(500, "INTERNAL", "انتقال ناکام");

    return ok(result);
  });
}
