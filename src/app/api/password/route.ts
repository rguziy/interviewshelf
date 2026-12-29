import { NextResponse } from "next/server";
import { changePassword, getSession } from "@/lib/auth";
import { fail, sameOrigin, setSession } from "@/lib/http";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Cross-site request rejected.");
  if (!(await getSession())) return fail(401, "Sign in first.");
  const body = await request.json().catch(() => null);
  if (typeof body?.current !== "string" || typeof body?.next !== "string") return fail(400, "Bad request.");
  const result = await changePassword(body.current, body.next);
  if ("error" in result) return fail(400, result.error);
  return setSession(NextResponse.json({}), request, result.token);
}
