import { handle, ok } from "@/server/http";
import { requireUser } from "@/server/auth/guards";
import { currentUser } from "@/server/auth/session";
import { studentOverview } from "@/server/queries/student";

/** GET /api/progress/overview — the signed-in student's multi-level rollup. */
export async function GET() {
  return handle(async () => {
    const user = await requireUser(await currentUser());
    return ok(await studentOverview(user.id));
  });
}
