import { handle, ok } from "@/server/http";
import { currentUser } from "@/server/auth/session";

/** GET /api/auth/me — current session user with roles and permissions. */
export async function GET() {
  return handle(async () => {
    const user = await currentUser();
    return ok({ user });
  });
}
