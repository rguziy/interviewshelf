import { NextResponse } from "next/server";
import { COOKIE, SESSION_SECONDS, getSession } from "@/lib/auth";

export const fail = (status: number, error: string, extra: object = {}) =>
  NextResponse.json({ error, ...extra }, { status });

/** Rejects requests sent by pages of other sites. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // not a browser cross-site request; the session cookie is SameSite=Strict
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error response unless the request comes from an admin with a changed password. */
export async function requireAdmin(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Cross-site request rejected.");
  const session = await getSession();
  if (!session) return fail(401, "Sign in first.");
  if (session.mustChange) return fail(403, "Change the default password first.");
  return null;
}

export function setSession(response: NextResponse, request: Request, token: string) {
  response.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: request.headers.get("x-forwarded-proto") === "https",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}
