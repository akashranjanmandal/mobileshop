import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { db, ready } from "./db";

const PROD = process.env.NODE_ENV === "production";
const COOKIE = PROD ? "__Host-sid" : "sid";
const SESSION_MS = 7 * 864e5;

export function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = scryptSync(pw, Buffer.from(salt, "hex"), 64);
  const b = Buffer.from(hash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
const DUMMY = hashPassword(randomBytes(8).toString("hex"));
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export async function clientIp() {
  const h = await headers();
  // trusted only behind a proxy that overwrites these headers (Vercel, Cloudflare, nginx)
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

/** Fixed-window limiter stored in Turso, so it holds across serverless instances. */
export async function limited(key: string, max: number, windowMs: number) {
  await ready();
  const now = Date.now();
  const { rows } = await db.execute({
    sql: `INSERT INTO hits(key, n, reset) VALUES (?, 1, ?)
          ON CONFLICT(key) DO UPDATE SET n = CASE WHEN reset < ? THEN 1 ELSE n + 1 END,
                                         reset = CASE WHEN reset < ? THEN excluded.reset ELSE reset END
          RETURNING n`,
    args: [key, now + windowMs, now, now],
  });
  return Number(rows[0].n) > max;
}

export async function login(email: string, password: string) {
  await ready();
  const { rows } = await db.execute({ sql: "SELECT id, pass FROM admins WHERE email = ?", args: [email.trim().toLowerCase()] });
  // always run scrypt so response time doesn't reveal whether the email exists
  const ok = verifyPassword(password, rows[0] ? String(rows[0].pass) : DUMMY) && !!rows[0];
  if (!ok) return false;
  const token = randomBytes(32).toString("base64url");
  await db.batch(
    [
      { sql: "DELETE FROM sessions WHERE expires < ?", args: [Date.now()] },
      { sql: "INSERT INTO sessions(token_hash, admin_id, expires) VALUES (?, ?, ?)", args: [sha(token), Number(rows[0].id), Date.now() + SESSION_MS] },
    ],
    "write",
  );
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: PROD, sameSite: "strict", path: "/", maxAge: SESSION_MS / 1000 });
  return true;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.execute({ sql: "DELETE FROM sessions WHERE token_hash = ?", args: [sha(token)] });
  jar.delete(COOKIE);
}

export type Admin = { id: number; email: string; tokenHash: string };

/** Call at the top of every admin page and every admin Server Action. */
export async function requireAdmin(): Promise<Admin> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (token) {
    await ready();
    const { rows } = await db.execute({
      sql: "SELECT a.id, a.email FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token_hash = ? AND s.expires > ?",
      args: [sha(token), Date.now()],
    });
    if (rows[0]) return { id: Number(rows[0].id), email: String(rows[0].email), tokenHash: sha(token) };
  }
  redirect("/admin/login");
}
