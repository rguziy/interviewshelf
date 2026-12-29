import { exportPack } from "@/lib/pack";

export async function GET(_: Request, ctx: { params: Promise<{ topic: string }> }) {
  const { topic } = await ctx.params;
  const pack = await exportPack(topic);
  if (!pack) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(pack.zip), {
    headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${pack.filename}"` },
  });
}
