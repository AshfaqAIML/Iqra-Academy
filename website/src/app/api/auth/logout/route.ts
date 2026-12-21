import { NextResponse } from "next/server";
import { handle, ok } from "@/server/http";
import { destroySession, SESSION_COOKIE } from "@/server/auth/session";
import { cookies } from "next/headers";

/** POST /api/auth/logout — destroys the current session row + cookie. */
export async function POST() {
  return handle(async () => {
    const jar = await cookies();
    await destroySession(jar.get(SESSION_COOKIE)?.value);
    const response: NextResponse = ok({ loggedOut: true });
    response.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
    return response;
  });
}
