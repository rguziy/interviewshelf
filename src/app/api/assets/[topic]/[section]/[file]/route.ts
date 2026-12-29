import { promises as fs } from "node:fs";
import path from "node:path";
import { parseKey, topicsDir } from "@/lib/shelf";

const SLUG = /^[a-z0-9-]+$/;
const FILE = /^[A-Za-z0-9._-]+\.(png|jpe?g|gif|webp)$/i;
const TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp",
};

export async function GET(_: Request, ctx: { params: Promise<{ topic: string; section: string; file: string }> }) {
  const { topic, section, file } = await ctx.params;
  const notFound = new Response("Not found", { status: 404 });
  const name = parseKey(topic);
  if (!name || !SLUG.test(section) || !FILE.test(file)) return notFound;

  try {
    const root = await fs.realpath(topicsDir());
    const target = await fs.realpath(path.join(root, name.key, section, "images", file));
    if (!target.startsWith(root + path.sep)) return notFound;
    return new Response(new Uint8Array(await fs.readFile(target)), {
      headers: {
        "Content-Type": TYPES[file.split(".").pop()!.toLowerCase()],
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return notFound;
  }
}
