"use client";

import { useRef, useState } from "react";
import { inr, type Product } from "@/lib/types";
import { Photo } from "./Photo";
import { Lines } from "./ui";

/** Giant statement, then a Dialed-style edge-to-edge carousel of featured phones. */
export function Spotlight({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(products.length / 3));

  const go = (dir: number) => {
    const t = track.current!;
    t.scrollBy({ left: dir * t.clientWidth, behavior: "smooth" });
  };

  return (
    <section id="phones" data-theme="light" className="bg-paper pb-20 pt-24 md:pb-28 md:pt-36">
      <h2 className="t-mega px-page text-[clamp(3.2rem,9.3vw,19rem)]">
        <Lines lines={["New.", "Renewed.", <span key="r" className="text-red">Never second best.</span>]} />
      </h2>

      {products.length > 0 && (
        <>
          <div className="px-page mb-5 mt-20 flex items-end justify-between md:mt-28">
            <p className="t-label text-stone" data-fade>
              In the spotlight
            </p>
            <p className="t-label text-stone" data-fade>
              {products.length} phones
            </p>
          </div>
          <div
            ref={track}
            onScroll={(e) => setPage(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar px-page flex snap-x snap-proximity gap-2 overflow-x-auto overflow-y-hidden scroll-px-[max(1.25rem,1.4vw)]"
            // overflow-y-hidden: without it the row is also a (empty) vertical scroller and phones trap vertical swipes in it.
            // sideways gestures belong to the carousel; vertical ones keep the page's smooth scroll
            data-lenis-prevent-horizontal
          >
            {products.map((p) => (
              <button key={p.id} onClick={() => onOpen(p)} className="group w-[82vw] shrink-0 snap-start text-left sm:w-[46vw] lg:w-[calc((100vw-2.8vw-1rem)/3)]" data-fade>
                <div className="relative aspect-[4/5] overflow-hidden bg-bone">
                  <Photo p={p} className="absolute inset-[8%] size-[84%] transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]" />
                  <span className={`t-label absolute left-4 top-4 ${p.kind === "new" ? "dot-new" : "dot-renewed"}`}>{p.kind === "new" ? "New" : `Renewed · ${p.grade}`}</span>
                </div>
                <div className="flex items-baseline gap-6 px-3 pt-3 text-[0.95rem]">
                  <span>{p.name}</span>
                  <span className="text-stone">{p.storage}</span>
                </div>
                <div className="px-3 pt-0.5 text-[0.95rem] text-stone tnum">
                  {inr(p.price)}
                  {p.mrp && p.mrp > p.price ? <span className="ml-2 line-through opacity-60">{inr(p.mrp)}</span> : null}
                </div>
              </button>
            ))}
          </div>
          {pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-5 text-[0.9rem]">
              <button onClick={() => go(-1)} disabled={page === 0} className="transition-opacity disabled:opacity-30">
                Prev
              </button>
              <span className="flex gap-2" aria-hidden>
                {Array.from({ length: pages }, (_, i) => (
                  <span key={i} className={`h-4 w-px transition-colors ${i === page ? "bg-ink" : "bg-ink/20"}`} />
                ))}
              </span>
              <button onClick={() => go(1)} disabled={page >= pages - 1} className="transition-opacity disabled:opacity-30">
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
