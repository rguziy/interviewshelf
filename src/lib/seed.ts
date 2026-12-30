import { promises as fs } from "node:fs";
import path from "node:path";
import { compare, install, readPack } from "@/lib/pack";
import { dataDir } from "@/lib/shelf";

/**
 * Puts the bundled Packs from examples/ on the shelf at server start.
 * Every id and version is added once (remembered in data/seeded.json), so a Pack
 * deleted in Admin stays deleted. An installed Pack is never overwritten.
 */
export async function seedShelf(): Promise<void> {
  if (process.env.SEED_EXAMPLES === "false") return;
  const source = process.env.EXAMPLES_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "examples");
  const zips = (await fs.readdir(source).catch(() => [])).filter((name) => name.endsWith(".zip")).sort();
  if (zips.length === 0) return;

  const marker = path.join(/* turbopackIgnore: true */ dataDir(), "seeded.json");
  let seeded: Set<string>;
  try {
    seeded = new Set(JSON.parse(await fs.readFile(marker, "utf8")) as string[]);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn(`Examples not added: cannot read ${marker}: ${(error as Error).message}`);
      return;
    }
    seeded = new Set();
  }

  for (const name of zips) {
    try {
      const pack = await readPack(await fs.readFile(path.join(source, name)));
      const key = `${pack.id}@${pack.version}`;
      if (seeded.has(key)) continue;
      if (!(await compare(pack))) {
        await install(pack);
        console.log(`Added example Pack: ${pack.title} ${pack.version}`);
      }
      seeded.add(key);
      await fs.writeFile(marker, JSON.stringify([...seeded], null, 2));
    } catch (error) {
      console.warn(`Example Pack not added (${name}): ${(error as Error).message}`);
    }
  }
}
