import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import yauzl from "yauzl";
import yazl from "yazl";
import { MAX_QUESTION_BYTES, SLUG, VERSION, dataDir, parseKey, parseQuestion, topicsDir } from "@/lib/shelf";

const mb = (name: string, fallback: number) => (Number(process.env[name]) || fallback) * 1024 * 1024;

export const limits = () => ({
  zip: mb("MAX_ZIP_MB", 20),
  unpacked: mb("MAX_UNPACKED_MB", 50),
  image: mb("MAX_IMAGE_MB", 2),
  files: Number(process.env.MAX_PACK_FILES) || 5000,
});

const IMAGE_NAME = /^[A-Za-z0-9._-]+\.(png|jpe?g|gif|webp)$/i;
const IGNORED = /(^|\/)(__MACOSX\/|\.DS_Store$|Thumbs\.db$|desktop\.ini$)/;

export class PackError extends Error {
  constructor(public problems: string[]) {
    super(problems[0]);
  }
}

type Files = Map<string, Buffer>;

/** Reads a zip into memory, enforcing limits on the real (not only declared) sizes. */
function unzip(zip: Buffer): Promise<Files> {
  const max = limits();
  return new Promise((resolve, reject) => {
    const stop = (message: string) => reject(new PackError([message]));
    yauzl.fromBuffer(zip, { lazyEntries: true, validateEntrySizes: true }, (error, archive) => {
      if (error) return stop(`Not a valid zip file: ${error.message}`);
      const files: Files = new Map();
      let total = 0;
      let count = 0;
      archive.on("error", (e: Error) => stop(`Invalid zip file: ${e.message}`)); // includes unsafe paths
      archive.on("end", () => resolve(files));
      archive.on("entry", (entry: yauzl.Entry) => {
        const name = entry.fileName;
        if (name.endsWith("/") || IGNORED.test(name)) return archive.readEntry();
        if (++count > max.files) return stop(`More than ${max.files} files.`);
        if (((entry.externalFileAttributes >>> 16) & 0o170000) === 0o120000) return stop(`${name}: symbolic links are not allowed.`);
        if (files.has(name)) return stop(`${name}: appears twice in the zip.`);
        total += entry.uncompressedSize;
        if (total > max.unpacked) return stop("Unpacked size is over the limit.");
        archive.openReadStream(entry, (openError, stream) => {
          if (openError) return stop(`${name}: ${openError.message}`);
          const chunks: Buffer[] = [];
          stream.on("data", (chunk: Buffer) => chunks.push(chunk));
          stream.on("error", (e) => stop(`${name}: ${e.message}`));
          stream.on("end", () => {
            files.set(name, Buffer.concat(chunks));
            archive.readEntry();
          });
        });
      });
      archive.readEntry();
    });
  });
}

function isImage(name: string, data: Buffer): boolean {
  const starts = (hex: string) => data.subarray(0, hex.length / 2).toString("hex") === hex;
  switch (name.split(".").pop()!.toLowerCase()) {
    case "png": return starts("89504e470d0a1a0a");
    case "gif": return starts("474946383761") || starts("474946383961");
    case "webp": return starts("52494646") && data.subarray(8, 12).toString("ascii") === "WEBP";
    default: return starts("ffd8ff");
  }
}

export type Pack = { id: string; version: string; title: string; files: Files };

export async function readPack(zip: Buffer): Promise<Pack> {
  let files = await unzip(zip);

  // topic.yaml sits at the zip root or in a single top folder.
  if (!files.has("topic.yaml")) {
    const tops = new Set([...files.keys()].map((n) => n.split("/")[0]));
    const top = tops.size === 1 ? `${[...tops][0]}/` : "";
    if (!top || !files.has(`${top}topic.yaml`)) throw new PackError(["topic.yaml not found."]);
    files = new Map([...files].map(([n, d]) => [n.slice(top.length), d]));
  }

  let meta: { formatVersion?: unknown; id?: unknown; title?: unknown; version?: unknown };
  try {
    meta = parseYaml(files.get("topic.yaml")!.toString("utf8")) ?? {};
  } catch (error) {
    throw new PackError([`topic.yaml: ${(error as Error).message.split("\n")[0]}`]);
  }
  const problems: string[] = [];
  if (meta.formatVersion !== 1) problems.push("topic.yaml: formatVersion must be 1.");
  if (typeof meta.id !== "string" || !SLUG.test(meta.id) || meta.id.length > 80)
    problems.push("topic.yaml: id must use lowercase letters, digits and hyphens.");
  if (typeof meta.title !== "string" || !meta.title.trim()) problems.push("topic.yaml: title is required.");

  if (meta.version !== undefined && (typeof meta.version !== "string" || !VERSION.test(meta.version)))
    problems.push('topic.yaml: version must be a quoted string such as "1.1" (letters, digits, dots, hyphens; up to 20).');

  let questions = 0;
  for (const [name, data] of files) {
    if (name === "topic.yaml") continue;
    const parts = name.split("/");
    const [section] = parts;
    if (parts.length === 2 && name.endsWith(".md")) {
      const id = parts[1].slice(0, -3);
      if (!SLUG.test(section) || section === "practice" || !SLUG.test(id)) {
        problems.push(`${name}: bad section or file name.`);
        continue;
      }
      if (data.length > MAX_QUESTION_BYTES) {
        problems.push(`${name}: larger than 100 KB.`);
        continue;
      }
      const question = parseQuestion(id, data.toString("utf8"));
      if (!question) {
        problems.push(`${name}: needs a title, one "<!-- answer -->" line and an answer.`);
        continue;
      }
      questions++;
      const text = `${question.body}\n${question.answer}`.replace(/^(```|~~~)[\s\S]*?^\1/gm, "").replace(/`[^`\n]*`/g, "");
      for (const [, link] of text.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)/g)) {
        const target = `${section}/${link.replace(/^\.\//, "")}`;
        if (!link.replace(/^\.\//, "").startsWith("images/") || !files.has(target))
          problems.push(`${name}: image "${link}" is not in the section's images/ folder.`);
      }
    } else if (parts.length === 3 && parts[1] === "images" && SLUG.test(section) && IMAGE_NAME.test(parts[2])) {
      if (data.length > limits().image) problems.push(`${name}: image is over the size limit.`);
      else if (!isImage(name, data)) problems.push(`${name}: content is not a ${parts[2].split(".").pop()} image.`);
    } else {
      problems.push(`${name}: file is not allowed here.`);
    }
  }
  if (questions === 0 && problems.length === 0) problems.push("The Pack has no questions.");
  if (problems.length) throw new PackError(problems.slice(0, 50));

  return { id: meta.id as string, version: (meta.version as string | undefined) ?? "", title: meta.title as string, files };
}

async function exists(dir: string): Promise<boolean> {
  return fs.stat(dir).then(() => true, () => false);
}

/** Lists the files of an installed topic that belong to the Pack format. Symbolic links are skipped. */
async function topicFiles(dir: string, prefix = ""): Promise<string[]> {
  const found: string[] = [];
  for (const entry of await fs.readdir(path.join(dir, prefix), { withFileTypes: true })) {
    const name = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...(await topicFiles(dir, name)));
    else if (entry.isFile() && (name === "topic.yaml" || entry.name.endsWith(".md") || IMAGE_NAME.test(entry.name))
      && !IGNORED.test(name)) found.push(name);
  }
  return found;
}

export type Changes = { added: number; changed: number; removed: number };

type Meta = { id: string; version: string };

async function readMeta(dir: string): Promise<Meta | null> {
  try {
    const meta = parseYaml(await fs.readFile(path.join(dir, "topic.yaml"), "utf8"));
    return { id: String(meta.id), version: meta.version === undefined ? "" : String(meta.version) };
  } catch {
    return null;
  }
}

const folderName = ({ id, version }: Meta) => (version ? `${id}@${version}` : id);

/** The installed folder with the same id and version, or else the folder a new copy goes to. */
async function folderFor(pack: Pack): Promise<string> {
  await fs.mkdir(topicsDir(), { recursive: true });
  for (const entry of await fs.readdir(topicsDir(), { withFileTypes: true })) {
    if (!entry.isDirectory() || parseKey(entry.name)?.id !== pack.id) continue;
    const meta = await readMeta(path.join(topicsDir(), entry.name));
    if (meta?.id === pack.id && meta.version === pack.version) return path.join(topicsDir(), entry.name);
  }
  return path.join(topicsDir(), folderName(pack));
}

export async function compare(pack: Pack): Promise<Changes | null> {
  const dir = await folderFor(pack);
  if (!(await exists(dir))) return null;
  // A plain "id" folder holding another version is not a conflict: install() renames it.
  const meta = await readMeta(dir);
  if (meta && meta.version !== pack.version && VERSION.test(meta.version)) return null;
  const changes = { added: 0, changed: 0, removed: 0 };
  const old = new Set(await topicFiles(dir));
  for (const [name, data] of pack.files) {
    if (!old.delete(name)) changes.added++;
    else if (!data.equals(await fs.readFile(path.join(dir, name)))) changes.changed++;
  }
  changes.removed = old.size;
  return changes;
}

// Imports and deletes run one at a time.
let queue: Promise<unknown> = Promise.resolve();
export function exclusive<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task, task);
  queue = run.catch(() => undefined);
  return run;
}

/** Writes the Pack to a temporary folder, then swaps it in, so a failure keeps the old topic. */
export async function install(pack: Pack): Promise<void> {
  const work = path.join(/* turbopackIgnore: true */ dataDir(), ".tmp", randomBytes(8).toString("hex"));
  const fresh = path.join(work, "new");
  const target = await folderFor(pack);
  try {
    for (const [name, data] of pack.files) {
      const file = path.join(fresh, name);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, data, { flag: "wx" });
    }
    const current = await readMeta(target);
    if (current && current.version !== pack.version && VERSION.test(current.version)) {
      const moved = path.join(topicsDir(), folderName(current));
      if (!(await exists(moved))) await fs.rename(target, moved);
    }
    const replacing = await exists(target);
    if (replacing) await fs.rename(target, path.join(work, "old"));
    try {
      await fs.rename(fresh, target);
    } catch (error) {
      if (replacing) await fs.rename(path.join(work, "old"), target);
      throw error;
    }
  } finally {
    await fs.rm(work, { recursive: true, force: true });
  }
}

export async function removeTopic(raw: string): Promise<boolean> {
  const name = parseKey(raw);
  if (!name) return false;
  const dir = path.join(topicsDir(), name.key);
  if (!(await exists(dir))) return false;
  await fs.rm(dir, { recursive: true, force: true });
  return true;
}

export async function exportPack(raw: string): Promise<{ zip: Buffer; filename: string } | null> {
  const name = parseKey(raw);
  if (!name) return null;
  const dir = path.join(topicsDir(), name.key);
  const meta = await readMeta(dir);
  if (!meta || meta.id !== name.id) return null;

  const zip = new yazl.ZipFile();
  for (const file of (await topicFiles(dir)).sort()) zip.addBuffer(await fs.readFile(path.join(dir, file)), `${meta.id}/${file}`);
  zip.end();
  const chunks: Buffer[] = [];
  for await (const chunk of zip.outputStream) chunks.push(chunk as Buffer);
  const suffix = VERSION.test(meta.version) ? `-${meta.version}` : "";
  return { zip: Buffer.concat(chunks), filename: `${meta.id}${suffix}.zip` };
}
