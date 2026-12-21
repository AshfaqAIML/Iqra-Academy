import { handle, ok } from "@/server/http";
import { videoQuerySchema } from "@/lib/validation/library";
import { listPublishedVideos, listPlaylists } from "@/server/queries/library";

/** GET /api/videos — PUBLISHED video resources only (§3). Videos are
 *  optional supplements and never replace written lessons; drafts stay
 *  admin-only until review. */
export async function GET(request: Request) {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = videoQuerySchema.parse(params);
    const [videos, playlists] = await Promise.all([listPublishedVideos(query), listPlaylists()]);
    return ok({ videos, playlists });
  });
}
