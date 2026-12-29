import { NextResponse } from "next/server";
import { fail, requireAdmin } from "@/lib/http";
import { exclusive, removeTopic } from "@/lib/pack";

export async function DELETE(request: Request, ctx: { params: Promise<{ topic: string }> }) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const { topic } = await ctx.params;
  try {
    return (await exclusive(() => removeTopic(topic))) ? NextResponse.json({}) : fail(404, "Topic not found.");
  } catch (error) {
    console.error(error);
    return fail(500, "Delete failed. Check that the data folder is writable (see the server log).");
  }
}
