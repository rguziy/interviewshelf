import { promises as fs } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

export const SLUG = /^[a-z0-9-]+$/;
export const MAX_QUESTION_BYTES = 100 * 1024;

export const VERSION = /^[0-9A-Za-z][0-9A-Za-z._-]{0,19}$/;

/** A topic folder is named "id" or "id@version", so that versions can live side by side. */
export function parseKey(raw: string): { key: string; id: string; version: string | null } | null {
  let key: string;
  try {
    key = decodeURIComponent(raw); // route parameters may arrive with "@" encoded
  } catch {
    return null;
  }
  const [id, version, extra] = key.split("@");
  if (extra !== undefined || !SLUG.test(id) || (version !== undefined && !VERSION.test(version))) return null;
  return { key, id, version: version ?? null };
}

export type Question = { id: string; title: string; body: string; answer: string };
export type Section = { id: string; title: string; questions: Question[] };
export type Topic = { id: string; title: string; description: string; icon: string; version: string; sections: Section[] };

export function dataDir(): string {
  return process.env.DATA_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), "data");
}

export function topicsDir(): string {
  return path.join(/* turbopackIgnore: true */ dataDir(), "topics");
}

/** Splits a question file into front matter, question body and answer. Returns null if invalid. */
export function parseQuestion(id: string, source: string): Question | null {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n"));
  if (!match) return null;

  let title: unknown;
  try {
    title = (parseYaml(match[1]) as { title?: unknown } | null)?.title;
  } catch {
    return null;
  }
  if (typeof title !== "string" || !title.trim()) return null;

  // The marker counts only outside fenced code blocks.
  const lines = match[2].split("\n");
  const markers: number[] = [];
  let fence = "";
  lines.forEach((line, i) => {
    const f = /^\s{0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (f) {
      if (!fence) fence = f[1];
      else if (f[1][0] === fence[0] && f[1].length >= fence.length && !f[2].trim()) fence = "";
    } else if (!fence && line.trim() === "<!-- answer -->") {
      markers.push(i);
    }
  });
  if (markers.length !== 1) return null;

  const body = lines.slice(0, markers[0]).join("\n").trim();
  const answer = lines.slice(markers[0] + 1).join("\n").trim();
  return answer ? { id, title: title.trim(), body, answer } : null;
}

const titleFromSlug = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** Directory entries with slug names; symbolic links are ignored because Dirent does not follow them. */
async function entries(dir: string) {
  try {
    return (await fs.readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function loadSection(dir: string, id: string, title: string): Promise<Section> {
  const questions: Question[] = [];
  for (const entry of await entries(dir)) {
    const qid = entry.name.replace(/\.md$/, "");
    if (!entry.isFile() || !entry.name.endsWith(".md") || !SLUG.test(qid)) continue;
    const file = path.join(dir, entry.name);
    if ((await fs.stat(file)).size > MAX_QUESTION_BYTES) {
      console.warn(`Skipped (too large): ${file}`);
      continue;
    }
    const question = parseQuestion(qid, await fs.readFile(file, "utf8"));
    if (question) questions.push(question);
    else console.warn(`Skipped (invalid format): ${file}`);
  }
  return { id, title, questions };
}

export async function loadTopic(raw: string): Promise<Topic | null> {
  const name = parseKey(raw);
  if (!name) return null;
  const dir = path.join(topicsDir(), name.key);

  let meta: { formatVersion?: unknown; id?: unknown; title?: unknown; description?: unknown; icon?: unknown; version?: unknown; sections?: unknown };
  try {
    meta = parseYaml(await fs.readFile(path.join(dir, "topic.yaml"), "utf8")) ?? {};
  } catch {
    return null;
  }
  const version = typeof meta.version === "string" || typeof meta.version === "number" ? String(meta.version) : "";
  if (meta.formatVersion !== 1 || meta.id !== name.id || typeof meta.title !== "string"
    || (name.version !== null && name.version !== version)) {
    console.warn(`Skipped topic (invalid topic.yaml): ${dir}`);
    return null;
  }

  // "practice" is reserved by the practice page URL.
  const folders = (await entries(dir))
    .filter((e) => e.isDirectory() && SLUG.test(e.name) && e.name !== "practice")
    .map((e) => e.name);

  const listed = (Array.isArray(meta.sections) ? meta.sections : []) as { id?: unknown; title?: unknown }[];
  const order = new Map<string, string>();
  for (const s of listed) {
    if (typeof s?.id === "string" && folders.includes(s.id)) {
      order.set(s.id, typeof s.title === "string" ? s.title : titleFromSlug(s.id));
    }
  }
  for (const folder of folders) if (!order.has(folder)) order.set(folder, titleFromSlug(folder));

  const sections = await Promise.all([...order].map(([sid, title]) => loadSection(path.join(dir, sid), sid, title)));

  return {
    id: name.key, // used in URLs: the folder name
    title: meta.title,
    description: typeof meta.description === "string" ? meta.description : "",
    icon: typeof meta.icon === "string" && meta.icon.trim() ? [...meta.icon.trim()].slice(0, 4).join("") : "📘",
    version,
    sections: sections.filter((s) => s.questions.length > 0),
  };
}

export async function loadShelf(): Promise<Topic[]> {
  const ids = (await entries(topicsDir())).filter((e) => e.isDirectory()).map((e) => e.name);
  const topics = await Promise.all(ids.map(loadTopic));
  return topics.filter((t): t is Topic => t !== null)// by title, newest version first
    .sort((a, b) => a.title.localeCompare(b.title) || b.version.localeCompare(a.version, undefined, { numeric: true }));
}
