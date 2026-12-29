import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/auth";
import { fail, sameOrigin } from "@/lib/http";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, "Cross-site request rejected.");
  const response = NextResponse.json({});
  response.cookies.delete(COOKIE);
  return response;
}
