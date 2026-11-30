"use server";

import { db } from "@/lib/db";
import { clientIp, limited } from "@/lib/auth";

const str = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function sendEnquiry(_: unknown, form: FormData): Promise<{ ok?: boolean; error?: string }> {
  if (str(form.get("website"), 10)) return { ok: true }; // honeypot: bots fill hidden fields
  const name = str(form.get("name"), 80);
  const phone = str(form.get("phone"), 20);
  if (name.length < 2 || !/^\+?[\d\s-]{7,18}$/.test(phone)) return { error: "Please share your name and a valid phone number." };
  if (await limited(`enq:${await clientIp()}`, 5, 60 * 60_000)) return { error: "We've got your messages — we'll call you shortly." };
  await db.execute({
    sql: "INSERT INTO enquiries(name, phone, product, message) VALUES (?, ?, ?, ?)",
    args: [name, phone, str(form.get("product"), 120), str(form.get("message"), 1000)],
  });
  return { ok: true };
}
