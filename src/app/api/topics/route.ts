import { NextResponse } from "next/server";
import { fail, requireAdmin } from "@/lib/http";
import { PackError, compare, exclusive, install, limits, readPack } from "@/lib/pack";

/** Reads the request body, keeping nothing past the limit. */
async function readBody(request: Request, max: number): Promise<Buffer | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    // Over the limit: keep reading but discard, so the client gets the answer instead of a reset connection.
    if (size <= max) chunks.push(value);
  }
  return size <= max ? Buffer.concat(chunks) : null;
}

/** Imports a Pack sent as the raw request body. An existing topic is replaced only with ?replace=1. */
export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const zip = await readBody(request, limits().zip);
  if (!zip) return fail(413, "The zip file is over the size limit.");
  const replace = new URL(request.url).searchParams.get("replace") === "1";

  try {
    const pack = await readPack(zip);
    const label = pack.version ? `${pack.title} v${pack.version}` : pack.title;
    return await exclusive(async () => {
      const changes = await compare(pack);
      if (changes && !replace) return fail(409, `The topic "${label}" already exists.`, { changes });
      await install(pack);
      return NextResponse.json({ id: pack.id, title: label, replaced: changes !== null });
    });
  } catch (error) {
    if (error instanceof PackError) return fail(400, "The Pack was not imported.", { problems: error.problems });
    console.error(error);
    return fail(500, "Import failed. Check that the data folder is writable (see the server log).");
  }
}
