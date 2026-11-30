// Usage: npm run create-admin -- you@shop.com "a long password"
// Creates the admin, or resets the password if the email already exists.
import { createClient } from "@libsql/client";
import { randomBytes, scryptSync } from "node:crypto";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error('Usage: npm run create-admin -- you@shop.com "password of 10+ chars"');
  process.exit(1);
}
const db = createClient({ url: process.env.TURSO_DATABASE_URL || "file:local.db", authToken: process.env.TURSO_AUTH_TOKEN });
const salt = randomBytes(16);
const pass = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
await db.execute(`CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, pass TEXT NOT NULL)`);
await db.execute({
  sql: "INSERT INTO admins(email, pass) VALUES (?, ?) ON CONFLICT(email) DO UPDATE SET pass = excluded.pass",
  args: [email.trim().toLowerCase(), pass],
});
await db.execute("DELETE FROM sessions WHERE 1").catch(() => {});
console.log(`✓ Admin ready: ${email}`);
