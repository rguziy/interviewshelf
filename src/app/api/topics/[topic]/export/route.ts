import { exportPack } from "@/lib/pack";

export async function GET(_: Request, ctx: { params: Promise<{ topic: string }> }) {
  const { topic } = await ctx.params;
  const zip = await exportPack(topic);
  if (!zip) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(zip), {
    headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${topic}.zip"` },
  });
}
