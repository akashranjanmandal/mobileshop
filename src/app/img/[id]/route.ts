import { db, ready } from "@/lib/db";

export async function GET(_: Request, ctx: RouteContext<"/img/[id]">) {
  const { id } = await ctx.params;
  if (!/^\d{1,12}$/.test(id)) return new Response("Not found", { status: 404 });
  await ready();
  const { rows } = await db.execute({ sql: "SELECT data, mime FROM images WHERE id = ?", args: [id] });
  if (!rows[0]) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(rows[0].data as ArrayBuffer), {
    headers: { "Content-Type": String(rows[0].mime), "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
