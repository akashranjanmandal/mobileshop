"use client";

import { useMemo, useState } from "react";
import { inr, type Product } from "@/lib/types";
import { Photo } from "./Photo";
import { Lines } from "./ui";

type Kind = "new" | "renewed";

/** The full catalogue: text filters, hairline grid, photos edge to edge. */
export function Shelf({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) {
  const [kind, setKind] = useState<Kind>("new");
  const [brand, setBrand] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);
  const count = (k: Kind) => products.filter((p) => p.kind === k).length;

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const out = products.filter((p) => p.kind === kind && (!brand || p.brand === brand) && (!n || `${p.brand} ${p.name} ${p.storage} ${p.color}`.toLowerCase().includes(n)));
    if (sort !== "featured") out.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
    return out;
  }, [products, kind, brand, q, sort]);

  return (
    <section id="shelf" data-theme="light" className="bg-paper pb-24 md:pb-36">
      <div className="px-page border-t border-ink/10 pt-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <h2 className="t-display text-[clamp(2.6rem,6vw,7rem)]">
            <Lines lines={["The shelf."]} />
          </h2>
          <p className="max-w-[24rem] text-[0.95rem] leading-relaxed text-stone" data-fade>
            Live prices from the store. See one you like? Reserve it on WhatsApp and it will be waiting at the counter.
          </p>
        </div>

        {/* the two shelves */}
        <div role="tablist" aria-label="Condition" className="mt-12 grid grid-cols-2 border-b border-ink/15">
          {(
            [
              ["new", "Brand New", "Sealed box, full manufacturer warranty"],
              ["renewed", "Certified Renewed", "32-point checked, graded, store warranty"],
            ] as const
          ).map(([k, l, d]) => (
            <button
              key={k}
              role="tab"
              id={`tab-${k}`}
              aria-selected={kind === k}
              aria-controls="shelf-grid"
              onClick={() => setKind(k)}
              className="group relative pb-5 pt-2 text-left transition-colors"
            >
              <span className={`t-title flex items-baseline gap-2 text-[clamp(1.5rem,3.4vw,3.2rem)] transition-opacity duration-500 ${kind === k ? "" : "opacity-35 group-hover:opacity-70"}`}>
                <span className={k === "new" ? "dot-new" : "dot-renewed"}>{l}</span>
                <sup className="tnum text-[0.4em] opacity-60">{count(k)}</sup>
              </span>
              <span className={`mt-1 hidden text-[0.85rem] text-stone transition-opacity duration-500 sm:block ${kind === k ? "" : "opacity-50"}`}>{d}</span>
              <span className={`absolute -bottom-px left-0 h-0.5 w-full origin-left transition-transform duration-700 ease-[var(--ease-out)] ${k === "new" ? "bg-ink" : "bg-red"} ${kind === k ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          ))}
        </div>

        {/* filters */}
        <div className="sticky top-[4.5rem] z-20 -mx-[max(1.25rem,1.4vw)] border-b border-ink/10 bg-paper px-[max(1.25rem,1.4vw)] md:bg-paper/90 md:backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-3">
            <span className="hidden text-[0.9rem] text-stone md:block">
              Showing {list.length} {kind === "new" ? "brand-new" : "Certified Renewed"} phone{list.length === 1 ? "" : "s"}
            </span>
            <div className="ml-auto flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-[0.9rem] md:w-auto">
              <label className="flex items-center gap-2">
                <span className="text-stone">Brand</span>
                <select value={brand} onChange={(e) => setBrand(e.target.value)} className="bg-transparent outline-none">
                  <option value="">All</option>
                  {brands.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                <span className="text-stone">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent outline-none">
                  <option value="featured">Featured</option>
                  <option value="low">Price ↑</option>
                  <option value="high">Price ↓</option>
                </select>
              </label>
              <label className="ml-auto min-w-[8rem] flex-1 border-b border-ink/20 md:ml-0 md:w-48 md:flex-none">
                <span className="sr-only">Search phones</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full bg-transparent py-1 outline-none placeholder:text-stone" />
              </label>
            </div>
          </div>
        </div>

        <div id="shelf-grid" role="tabpanel" aria-labelledby={`tab-${kind}`} className="mt-2 grid grid-cols-2 gap-x-2 gap-y-8 md:grid-cols-3 xl:grid-cols-4 min-[2200px]:grid-cols-5">
          {list.map((p, i) => (
            <Card key={`${kind}-${p.id}`} p={p} i={i} onOpen={onOpen} />
          ))}
        </div>
        {!list.length && (
          <p className="py-24 text-center text-stone">
            {products.length ? "Nothing matches that yet. We restock every week — ask us in store." : "Fresh stock is being unboxed. Check back soon."}
          </p>
        )}
      </div>
    </section>
  );
}

function Card({ p, i, onOpen }: { p: Product; i: number; onOpen: (p: Product) => void }) {
  const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  return (
    <button onClick={() => onOpen(p)} style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }} className="group animate-[up_0.5s_var(--ease-out)_both] text-left">
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        <Photo p={p} className="absolute inset-[10%] size-[80%] transition-all duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
        {p.images[1] && <Photo p={p} i={1} className="absolute inset-[10%] size-[80%] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        <span className={`t-label absolute left-3 top-3 ${p.kind === "new" ? "dot-new" : "dot-renewed"}`}>{p.kind === "new" ? "New" : p.grade}</span>
        {off > 0 && <span className="t-label absolute right-3 top-3 bg-red px-1.5 py-0.5 tnum text-white">−{off}%</span>}
        {p.stock === 0 && <span className="t-label absolute bottom-3 left-3 text-stone">Ask for availability</span>}
        <span className="t-label absolute bottom-3 right-3 translate-y-2 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">View →</span>
      </div>
      <div className="flex flex-col gap-x-3 pt-3 text-[0.92rem] sm:flex-row sm:items-baseline sm:justify-between">
        <span className="line-clamp-2 sm:truncate">
          {p.brand} {p.name}
        </span>
        <span className="tnum shrink-0">
          {inr(p.price)}
          {off > 0 && <span className="ml-2 text-[0.8rem] text-stone line-through sm:hidden">{inr(p.mrp!)}</span>}
        </span>
      </div>
      <div className="flex justify-between gap-3 text-[0.82rem] text-stone">
        <span className="truncate">{[p.ram && `${p.ram} RAM`, p.storage, p.color].filter(Boolean).join(" · ")}</span>
        {off > 0 && <span className="tnum hidden line-through opacity-70 sm:inline">{inr(p.mrp!)}</span>}
      </div>
    </button>
  );
}
