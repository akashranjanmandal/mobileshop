// Adds demo phones so the site isn't empty on day one. Only runs when there are no products.
// Delete or edit them from /admin once real stock is in.
import { createClient } from "@libsql/client";

const db = createClient({ url: process.env.TURSO_DATABASE_URL || "file:local.db", authToken: process.env.TURSO_AUTH_TOKEN });
const has = await db.execute("SELECT count(*) AS n FROM products").catch(() => null);
if (!has) {
  console.error("Run the app once (npm run dev and open the site) so tables exist, then seed.");
  process.exit(1);
}
if (Number(has.rows[0].n) > 0) {
  console.log("Products already exist — nothing seeded.");
  process.exit(0);
}
const S = (o) => JSON.stringify(Object.entries(o));
const demo = [
  ["iPhone 16 Pro", "Apple", "new", null, 119900, 119900, "8 GB", "256 GB", "Desert Titanium", "#c9a27e", "Titanium. Camera Control. A18 Pro.", 1, S({ Display: '6.3" Super Retina XDR, 120 Hz', Chip: "A18 Pro", Camera: "48 MP Fusion + 48 MP Ultra Wide + 12 MP 5x", Battery: "Up to 27 h video" })],
  ["Galaxy S25 Ultra", "Samsung", "new", null, 129999, 134999, "12 GB", "256 GB", "Titanium Silverblue", "#6f8fd8", "Galaxy AI, a built-in S Pen and a 200 MP eye.", 1, S({ Display: '6.9" QHD+ AMOLED, 120 Hz', Processor: "Snapdragon 8 Elite for Galaxy", Camera: "200 MP + 50 MP + 50 MP + 10 MP", Battery: "5000 mAh, 45 W" })],
  ["OnePlus 13", "OnePlus", "new", null, 69999, 72999, "12 GB", "256 GB", "Midnight Ocean", "#2a4bff", "Smooth beyond belief.", 1, S({ Display: '6.82" 2K LTPO AMOLED', Processor: "Snapdragon 8 Elite", Camera: "50 MP Hasselblad triple", Battery: "6000 mAh, 100 W" })],
  ["Pixel 9", "Google", "new", null, 79999, 79999, "12 GB", "256 GB", "Peony", "#ff8fb1", "The best of Google AI, in your hand.", 0, S({ Display: '6.3" Actua OLED, 120 Hz', Processor: "Google Tensor G4", Camera: "50 MP + 48 MP ultrawide", Battery: "4700 mAh" })],
  ["iPhone 14", "Apple", "renewed", "Superb", 42999, 69900, "6 GB", "128 GB", "Midnight", "#ff2d4f", "Flagship feel, half the price.", 1, S({ Display: '6.1" Super Retina XDR', Chip: "A15 Bionic", "Battery health": "92%", Warranty: "Store warranty included" })],
  ["Galaxy S23", "Samsung", "renewed", "Excellent", 34999, 74999, "8 GB", "256 GB", "Phantom Black", "#7c5cff", "Compact power, beautifully kept.", 0, S({ Display: '6.1" Dynamic AMOLED 2X', Processor: "Snapdragon 8 Gen 2", "Battery health": "88%" })],
  ["Nothing Phone (3a)", "Nothing", "new", null, 24999, 27999, "8 GB", "128 GB", "White", "#9aa4b8", "Glyphs, done brilliantly.", 0, S({ Display: '6.77" AMOLED, 120 Hz', Processor: "Snapdragon 7s Gen 3", Battery: "5000 mAh, 50 W" })],
  ["iPhone 13", "Apple", "renewed", "Good", 29999, 59900, "4 GB", "128 GB", "Blue", "#3a6bff", "A classic that still flies.", 0, S({ Display: '6.1" Super Retina XDR', Chip: "A15 Bionic", "Battery health": "86%" })],
];
await db.batch(
  demo.map((d, i) => ({
    sql: "INSERT INTO products(name, brand, kind, grade, price, mrp, ram, storage, color, accent, tagline, featured, specs, sort) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    args: [...d, i],
  })),
  "write",
);
console.log(`✓ Seeded ${demo.length} demo phones. Edit prices and add photos in /admin.`);
