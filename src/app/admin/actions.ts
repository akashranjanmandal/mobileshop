"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { clientIp, hashPassword, limited, login, logout, requireAdmin, verifyPassword } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/types";

type Result = { error?: string; id?: number };

/** Trust the bytes, not the filename or the browser's content-type. */
function sniffImage(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const t = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  if (t(0, 4) === "RIFF" && t(8, 4) === "WEBP") return "image/webp";
  return null;
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v: unknown) => {
  const n = Number(v);
  return v !== "" && v != null && Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};
const changed = () => revalidatePath("/", "layout");

export async function loginAction(_: unknown, form: FormData): Promise<Result> {
  if (await limited(`login:${await clientIp()}`, 8, 15 * 60_000)) return { error: "Too many attempts. Try again in 15 minutes." };
  const ok = await login(str(form.get("email"), 120), String(form.get("password") ?? "").slice(0, 200));
  if (!ok) return { error: "Wrong email or password." };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePassword(current: string, next: string): Promise<Result> {
  const admin = await requireAdmin();
  const { rows } = await db.execute({ sql: "SELECT pass FROM admins WHERE id = ?", args: [admin.id] });
  if (!verifyPassword(String(current), String(rows[0].pass))) return { error: "Current password is wrong." };
  if (String(next).length < 10) return { error: "New password needs at least 10 characters." };
  await db.batch(
    [
      { sql: "UPDATE admins SET pass = ? WHERE id = ?", args: [hashPassword(String(next)), admin.id] },
      { sql: "DELETE FROM sessions WHERE admin_id = ? AND token_hash != ?", args: [admin.id, admin.tokenHash] },
    ],
    "write",
  );
  return {};
}

const PCOLS = ["name", "brand", "kind", "grade", "price", "mrp", "ram", "storage", "color", "accent", "tagline", "description", "specs", "featured", "published", "stock", "sort"] as const;

export async function saveProduct(id: number | null, b: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  const kind = b.kind === "renewed" ? "renewed" : "new";
  const p: Record<(typeof PCOLS)[number], string | number | null> = {
    name: str(b.name, 120),
    brand: str(b.brand, 60),
    kind,
    grade: kind === "renewed" ? (["Superb", "Excellent", "Good"].includes(String(b.grade)) ? String(b.grade) : "Excellent") : null,
    price: int(b.price),
    mrp: int(b.mrp),
    ram: str(b.ram, 30),
    storage: str(b.storage, 30),
    color: str(b.color, 40),
    accent: /^#[0-9a-f]{6}$/i.test(String(b.accent)) ? String(b.accent) : "",
    tagline: str(b.tagline, 160),
    description: str(b.description, 3000),
    specs: JSON.stringify(
      (Array.isArray(b.specs) ? b.specs : [])
        .slice(0, 40)
        .map((s) => [str(s?.[0], 60), str(s?.[1], 200)])
        .filter((s) => s[0] && s[1]),
    ),
    featured: b.featured ? 1 : 0,
    published: b.published === false ? 0 : 1,
    stock: int(b.stock) ?? 1,
    sort: int(b.sort) ?? 0,
  };
  if (!p.name || !p.brand || p.price === null) return { error: "Name, brand and price are required." };
  const args = PCOLS.map((k) => p[k]);
  if (id) {
    await db.execute({ sql: `UPDATE products SET ${PCOLS.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`, args: [...args, id] });
  } else {
    const r = await db.execute({ sql: `INSERT INTO products(${PCOLS.join(", ")}) VALUES (${PCOLS.map(() => "?").join(", ")})`, args });
    id = Number(r.lastInsertRowid);
  }
  changed();
  return { id };
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  await db.batch(
    [
      { sql: "DELETE FROM images WHERE product_id = ?", args: [id] },
      { sql: "DELETE FROM products WHERE id = ?", args: [id] },
    ],
    "write",
  );
  changed();
}

export async function uploadImages(productId: number, form: FormData): Promise<Result> {
  await requireAdmin();
  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const { rows } = await db.execute({ sql: "SELECT count(*) AS n FROM images WHERE product_id = ?", args: [productId] });
  const have = Number(rows[0].n);
  if (!files.length) return { error: "Pick at least one photo." };
  if (have + files.length > 12) return { error: "Max 12 photos per phone." };
  const stmts = [];
  for (const [i, f] of files.entries()) {
    if (f.size > 3 * 1024 * 1024) return { error: `${f.name} is over 3 MB.` };
    const buf = new Uint8Array(await f.arrayBuffer());
    const mime = sniffImage(buf);
    if (!mime) return { error: `${f.name} is not a JPG, PNG or WebP image.` };
    stmts.push({ sql: "INSERT INTO images(product_id, data, sort, mime) VALUES (?, ?, ?, ?)", args: [productId, buf, have + i, mime] });
  }
  await db.batch(stmts, "write");
  changed();
  return {};
}

export async function setCover(imageId: number) {
  await requireAdmin();
  const { rows } = await db.execute({ sql: "SELECT product_id FROM images WHERE id = ?", args: [imageId] });
  if (!rows[0]) return;
  await db.batch(
    [
      { sql: "UPDATE images SET sort = sort + 1 WHERE product_id = ?", args: [rows[0].product_id] },
      { sql: "UPDATE images SET sort = 0 WHERE id = ?", args: [imageId] },
    ],
    "write",
  );
  changed();
}

export async function deleteImage(imageId: number) {
  await requireAdmin();
  await db.execute({ sql: "DELETE FROM images WHERE id = ?", args: [imageId] });
  changed();
}

export async function saveSettings(b: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  const stmts = Object.keys(DEFAULT_SETTINGS)
    .filter((k) => typeof b[k] === "string")
    .map((k) => ({
      sql: "INSERT INTO settings(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      args: [k, str(b[k], 600)],
    }));
  for (const k of ["map_url", "instagram", "facebook", "youtube"])
    if (b[k] && !/^https:\/\//.test(String(b[k]))) return { error: `The ${k.replace("_url", "")} link must start with https://` };
  if (stmts.length) await db.batch(stmts, "write");
  changed();
  return {};
}

export async function setHandled(id: number, handled: boolean) {
  await requireAdmin();
  await db.execute({ sql: "UPDATE enquiries SET handled = ? WHERE id = ?", args: [handled ? 1 : 0, id] });
  changed();
}

export async function deleteEnquiry(id: number) {
  await requireAdmin();
  await db.execute({ sql: "DELETE FROM enquiries WHERE id = ?", args: [id] });
  changed();
}
