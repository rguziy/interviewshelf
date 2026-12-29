import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { dataDir } from "@/lib/shelf";

export const COOKIE = "session";
export const SESSION_SECONDS = 12 * 60 * 60;
export const MIN_PASSWORD = 8;
const USER = "admin";

type Auth = { salt: string; hash: string; mustChange: boolean };
export type Session = { mustChange: boolean };

const authFile = () => path.join(/* turbopackIgnore: true */ dataDir(), "auth.json");
const keyFile = () => path.join(/* turbopackIgnore: true */ dataDir(), "session.key");

const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, (error, key) => (error ? reject(error) : resolve(key))),
  );

async function makeAuth(password: string, mustChange: boolean): Promise<Auth> {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: (await derive(password, salt)).toString("hex"), mustChange };
}

/** Reads a file, creating it with the given content first if it does not exist. */
async function readOrCreate(file: string, create: () => Promise<string>): Promise<string> {
  try {
    return await fs.readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  await fs.mkdir(path.dirname(file), { recursive: true });
  try {
    await fs.writeFile(file, await create(), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return fs.readFile(file, "utf8");
}

const readAuth = async (): Promise<Auth> =>
  JSON.parse(await readOrCreate(authFile(), async () => JSON.stringify(await makeAuth("admin", true))));

async function sign(payload: string): Promise<string> {
  const key = await readOrCreate(keyFile(), async () => randomBytes(32).toString("hex"));
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/** Changes with the password, so a password change ends all other sessions. */
const stamp = (auth: Auth) => createHash("sha256").update(auth.hash).digest("base64url").slice(0, 16);

async function createToken(auth: Auth): Promise<string> {
  const payload = `${Math.floor(Date.now() / 1000) + SESSION_SECONDS}.${stamp(auth)}`;
  return `${payload}.${await sign(payload)}`;
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [expires, version, signature] = token.split(".");
  if (!expires || !version || !signature) return null;

  const expected = Buffer.from(await sign(`${expires}.${version}`));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (Number(expires) < Date.now() / 1000) return null;

  const auth = await readAuth();
  return version === stamp(auth) ? { mustChange: auth.mustChange } : null;
}

async function passwordMatches(auth: Auth, password: string): Promise<boolean> {
  return timingSafeEqual(await derive(password, auth.salt), Buffer.from(auth.hash, "hex"));
}

// Failed logins are counted for the whole site: client addresses can be forged without a trusted proxy.
const WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILURES = 10;
let failures: number[] = [];

export async function login(user: string, password: string): Promise<{ token: string; mustChange: boolean } | "locked" | null> {
  failures = failures.filter((t) => Date.now() - t < WINDOW_MS);
  if (failures.length >= MAX_FAILURES) return "locked";
  // Count the attempt before the slow hash, so parallel requests cannot slip past the limit.
  const attempt = Date.now() + Math.random();
  failures.push(attempt);

  const auth = await readAuth();
  const ok = await passwordMatches(auth, password);
  if (!ok || user !== USER) return null;
  failures = failures.filter((t) => t !== attempt);
  return { token: await createToken(auth), mustChange: auth.mustChange };
}

export async function changePassword(current: string, next: string): Promise<{ token: string } | { error: string }> {
  if (next.length < MIN_PASSWORD) return { error: `The new password needs at least ${MIN_PASSWORD} characters.` };
  if (next === current) return { error: "The new password must differ from the current one." };
  if (!(await passwordMatches(await readAuth(), current))) return { error: "The current password is wrong." };

  const auth = await makeAuth(next, false);
  const temp = `${authFile()}.new`;
  await fs.writeFile(temp, JSON.stringify(auth), { mode: 0o600 });
  await fs.rename(temp, authFile());
  return { token: await createToken(auth) };
}
