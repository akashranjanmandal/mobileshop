import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminApp, type Enquiry } from "@/components/admin/AdminApp";
import { requireAdmin } from "@/lib/auth";
import { db, getSettings, listProducts } from "@/lib/db";

export const metadata: Metadata = { title: "Store admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="night grid min-h-[100svh] place-items-center text-white/50">Loading your store…</div>}>
      <Panel />
    </Suspense>
  );
}

async function Panel() {
  const admin = await requireAdmin();
  const [products, settings, enq] = await Promise.all([
    listProducts(false),
    getSettings(),
    db.execute("SELECT id, name, phone, product, message, handled, created FROM enquiries ORDER BY handled, id DESC LIMIT 500"),
  ]);
  const enquiries: Enquiry[] = enq.rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    phone: String(r.phone),
    product: String(r.product ?? ""),
    message: String(r.message ?? ""),
    handled: Boolean(r.handled),
    created: Number(r.created),
  }));
  return <AdminApp email={admin.email} products={products} settings={settings} enquiries={enquiries} />;
}
