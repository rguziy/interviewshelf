import { NextResponse } from "next/server";
import { login } from "@/lib/auth";
import { fail, sameOrigin, setSession } from "@/lib/http";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Cross-site request rejected.");
  const body = await request.json().catch(() => null);
  if (typeof body?.user !== "string" || typeof body?.password !== "string") return fail(400, "Bad request.");
  const result = await login(body.user, body.password);
  if (result === "locked") return fail(429, "Too many failed logins. Try again in a few minutes.");
  if (!result) return fail(401, "Wrong user name or password.");
  return setSession(NextResponse.json({ mustChange: result.mustChange }), request, result.token);
}
