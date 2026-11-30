"use client";

import { useMemo, useState } from "react";
import { inr, type Product } from "@/lib/types";
import { ProductVisual } from "./ProductVisual";
import { tilt, untilt } from "./tilt";
import { Split } from "./ui";

type Kind = "all" | "new" | "renewed";
type Sort = "featured" | "low" | "high";

export function Shelf({ products, brands, onOpen }: { products: Product[]; brands: string[]; onOpen: (p: Product) => void }) {
  const [kind, setKind] = useState<Kind>("all");
  const [brand, setBrand] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = products.filter(
      (p) =>
        (kind === "all" || p.kind === kind) &&
        (!brand || p.brand === brand) &&
        (!needle || `${p.brand} ${p.name} ${p.storage} ${p.color}`.toLowerCase().includes(needle)),
    );
    if (sort !== "featured") out.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
    return out;
  }, [products, kind, brand, q, sort]);

  return (
    <section id="shelf" className="relative bg-paper py-24 md:py-36">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p data-reveal className="eyebrow mb-5 text-blue">The shelf</p>
            <h2 data-split className="display text-[clamp(3rem,7vw,8.5rem)]">
              <Split text="Pick it up. *Feel* it." />
            </h2>
          </div>
          <p data-reveal className="max-w-sm text-ink/60">
            Prices and specs are live from our store. Like something? Reserve it on WhatsApp and it&apos;ll be waiting for you at the counter.
          </p>
        </div>

        {/* filters */}
        <div data-reveal className="sticky top-3 z-20 mt-12 flex flex-col gap-3 rounded-[1.6rem] p-2 glass md:top-24 lg:flex-row lg:items-center">
          <div className="flex gap-1 rounded-full bg-ink/5 p-1" role="group" aria-label="Condition">
            {(
              [
                ["all", "All"],
                ["new", "Brand New"],
                ["renewed", "Certified Renewed"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className="flex-1 whitespace-nowrap rounded-full px-4 py-2.5 text-[0.85rem] font-medium transition-all duration-500 aria-pressed:bg-ink aria-pressed:text-white aria-pressed:shadow-lg lg:flex-none"
              >
                {l}
              </button>
            ))}
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-1">
            <button className="chip shrink-0" aria-pressed={!brand} onClick={() => setBrand("")}>
              Every brand
            </button>
            {brands.map((b) => (
              <button key={b} className="chip shrink-0" aria-pressed={brand === b} onClick={() => setBrand(brand === b ? "" : b)}>
                {b}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 lg:w-56">
              <span className="sr-only">Search phones</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a model…"
                className="w-full rounded-full border border-ink/10 bg-white/70 px-5 py-2.5 text-[0.9rem] outline-none transition focus:border-blue focus:bg-white"
              />
            </label>
            <label>
              <span className="sr-only">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-full rounded-full border border-ink/10 bg-white/70 px-4 text-[0.85rem] outline-none focus:border-blue">
                <option value="featured">Featured</option>
                <option value="low">Price: low → high</option>
                <option value="high">Price: high → low</option>
              </select>
            </label>
          </div>
        </div>

        {/* grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" aria-live="polite">
          {list.map((p, i) => (
            <ProductCard key={`${p.id}-${kind}-${brand}-${sort}`} p={p} i={i} onOpen={onOpen} />
          ))}
        </div>
        {!list.length && (
          <div className="mt-10 rounded-[2rem] border border-dashed border-ink/15 p-16 text-center text-ink/55">
            {products.length ? "Nothing matches that yet — try another brand, or ask us in store. We restock every week." : "Fresh stock is being unboxed. Check back very soon."}
          </div>
        )}
      </div>
    </section>
  );
}

function ProductCard({ p, i, onOpen }: { p: Product; i: number; onOpen: (p: Product) => void }) {
  const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <button
      onClick={() => onOpen(p)}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
      className="card group flex animate-[rise_0.9s_var(--ease-dream)_both] flex-col bg-white p-5 text-left ring-1 ring-ink/5"
    >
      <div className="relative aspect-[4/4.2] overflow-hidden rounded-[1.3rem] bg-gradient-to-b from-mist to-[#fdf1f4]">
        <span
          className="absolute inset-[15%] rounded-full opacity-50 blur-2xl transition-all duration-700 group-hover:inset-[5%] group-hover:opacity-90"
          style={{ background: `radial-gradient(closest-side, ${p.accent || (p.kind === "renewed" ? "#ffa3b4" : "#93a9ff")}, transparent)` }}
        />
        <div className="lift absolute inset-[8%] transition-transform duration-700 ease-[var(--ease-dream)] group-hover:scale-[1.06]">
          <ProductVisual p={p} sizes="(min-width:1536px) 22vw, (min-width:1024px) 30vw, (min-width:640px) 46vw, 90vw" />
        </div>
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className={`${p.kind === "new" ? "badge-new" : "badge-renewed"} bg-white/85 backdrop-blur`}>{p.kind === "new" ? "Brand New" : p.grade}</span>
          {off > 0 && <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[0.64rem] text-white">−{off}%</span>}
        </div>
        {p.stock === 0 && <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[0.72rem] backdrop-blur">Ask for availability</span>}
      </div>
      <div className="mt-5 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <div className="text-[0.75rem] text-ink/45">{p.brand}</div>
          <h3 className="mt-0.5 truncate text-[1.2rem] font-medium tracking-tight">{p.name}</h3>
          <div className="mt-1 text-[0.82rem] text-ink/55">{[p.ram && `${p.ram} RAM`, p.storage, p.color].filter(Boolean).join(" · ")}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[1.15rem] font-semibold">{inr(p.price)}</div>
          {off > 0 && <div className="text-[0.8rem] text-ink/40 line-through">{inr(p.mrp!)}</div>}
        </div>
      </div>
    </button>
  );
}
