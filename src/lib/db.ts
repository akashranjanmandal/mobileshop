import "server-only";
import { createClient, type Client } from "@libsql/client/web";
import { DEFAULT_SETTINGS, type Product, type Settings, type Site } from "./types";

let client: Client | undefined;
/** Created on first query, so builds (which have no DB secrets) never touch it. */
export const db = new Proxy({} as Client, {
  get(_, key) {
    client ??= createClient({
      // https:// = plain HTTP per query; libsql:// would hold a WebSocket, which Workers can't share across requests
      url: (process.env.TURSO_DATABASE_URL ?? "").replace(/^libsql:/, "https:"),
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
    const v = client[key as keyof Client];
    return typeof v === "function" ? v.bind(client) : v;
  },
});

let migrated = false;
export async function ready() {
  if (migrated) return;
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pass TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, expires INTEGER NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS products(
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, brand TEXT NOT NULL,
        kind TEXT NOT NULL CHECK(kind IN ('new','renewed')), grade TEXT,
        price INTEGER NOT NULL, mrp INTEGER, ram TEXT, storage TEXT, color TEXT, accent TEXT,
        tagline TEXT, description TEXT, specs TEXT NOT NULL DEFAULT '[]',
        featured INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1,
        stock INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0,
        created INTEGER NOT NULL DEFAULT (unixepoch()))`,
      // shortcut: photos are stored as BLOBs in Turso (fine for a few hundred phones); move to R2/S3 if the catalog reaches thousands
      `CREATE TABLE IF NOT EXISTS images(id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, data BLOB NOT NULL, sort INTEGER NOT NULL DEFAULT 0, mime TEXT NOT NULL DEFAULT 'image/webp')`,
      `CREATE INDEX IF NOT EXISTS images_product ON images(product_id)`,
      `CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, product TEXT, message TEXT, handled INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL DEFAULT (unixepoch()))`,
      `CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
      `CREATE TABLE IF NOT EXISTS hits(key TEXT PRIMARY KEY, n INTEGER NOT NULL, reset INTEGER NOT NULL)`,
    ],
    "write",
  );
  migrated = true;
}

export async function getSettings(): Promise<Settings> {
  await ready();
  const { rows } = await db.execute("SELECT key, value FROM settings");
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, String(r.value)])) };
}

export async function listProducts(publicOnly: boolean): Promise<Product[]> {
  await ready();
  const { rows } = await db.execute(`
    SELECT p.*, (SELECT group_concat(id) FROM (SELECT id FROM images WHERE product_id = p.id ORDER BY sort, id)) AS image_ids
    FROM products p ${publicOnly ? "WHERE published = 1" : ""} ORDER BY featured DESC, sort, id DESC`);
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    brand: String(r.brand),
    kind: r.kind === "renewed" ? "renewed" : "new",
    grade: (r.grade as Product["grade"]) ?? null,
    price: Number(r.price),
    mrp: r.mrp == null ? null : Number(r.mrp),
    ram: String(r.ram ?? ""),
    storage: String(r.storage ?? ""),
    color: String(r.color ?? ""),
    accent: String(r.accent ?? ""),
    tagline: String(r.tagline ?? ""),
    description: String(r.description ?? ""),
    specs: JSON.parse(String(r.specs || "[]")),
    featured: Boolean(r.featured),
    published: Boolean(r.published),
    stock: Number(r.stock),
    sort: Number(r.sort),
    images: r.image_ids ? String(r.image_ids).split(",").map(Number) : [],
  }));
}

/** Everything the public site needs. Read per request: one Turso round-trip, always fresh after admin edits. */
export async function getSite(): Promise<Site> {
  const [settings, products] = await Promise.all([getSettings(), listProducts(true)]);
  return { settings, products };
}
