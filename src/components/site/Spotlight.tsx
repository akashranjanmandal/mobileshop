"use client";

import { useRef } from "react";
import { inr, type Product } from "@/lib/types";
import { gsap, useGSAP } from "./motion";
import { ProductVisual } from "./ProductVisual";
import { Arrow, Split } from "./ui";

/** Featured phones: pinned sideways ride on desktop, swipeable rail on touch. */
export function Spotlight({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const t = track.current;
        if (!t) return;
        const dist = () => t.scrollWidth - window.innerWidth + 80;
        const ride = gsap.to(t, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-spot-img]", t).forEach((img) =>
          gsap.fromTo(img, { xPercent: 12, rotate: 6 }, { xPercent: -12, rotate: -6, ease: "none", scrollTrigger: { trigger: img, containerAnimation: ride, start: "left right", end: "right left", scrub: true } }),
        );
      });
    },
    { scope: root, dependencies: [products.length] },
  );

  if (!products.length) return null;

  return (
    <section ref={root} className="sky relative overflow-hidden py-20 lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0">
      <div className="wrap mb-10 flex items-end justify-between gap-6 lg:mb-14">
        <h2 data-split className="display text-[clamp(2.6rem,6vw,7rem)]">
          <Split text="In the *spotlight.*" />
        </h2>
        <p data-reveal className="hidden max-w-xs text-ink/60 md:block">
          The phones people keep walking in for this month. Tap any to see every detail.
        </p>
      </div>
      <div className="no-scrollbar overflow-x-auto max-lg:snap-x max-lg:snap-mandatory lg:overflow-visible">
        <div ref={track} className="flex w-max gap-5 px-5 md:px-10 lg:gap-8 lg:pl-[max(2.5rem,calc((100vw-92rem)/2))]">
          {products.map((p, i) => (
            <button
              key={p.id}
              onClick={() => onOpen(p)}
              className="group relative flex h-[30rem] w-[80vw] max-w-[26rem] shrink-0 snap-center flex-col overflow-hidden rounded-[2rem] bg-white/60 p-6 text-left ring-1 ring-white transition-transform duration-700 ease-[var(--ease-dream)] hover:-translate-y-2 sm:w-[24rem] lg:h-[min(36rem,68svh)] lg:w-[min(30rem,34vw)] lg:max-w-none"
            >
              <span
                className="absolute inset-x-[-20%] top-[10%] aspect-square rounded-full opacity-60 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: `radial-gradient(closest-side, ${p.accent || (p.kind === "renewed" ? "#ffa3b4" : "#93a9ff")}, transparent)` }}
              />
              <div className="relative flex items-center justify-between">
                <span className="eyebrow text-ink/40">{String(i + 1).padStart(2, "0")}</span>
                <span className={p.kind === "new" ? "badge-new" : "badge-renewed"}>{p.kind === "new" ? "Brand New" : `Renewed · ${p.grade}`}</span>
              </div>
              <div data-spot-img className="relative my-4 flex-1">
                <ProductVisual p={p} sizes="(min-width:1024px) 34vw, 80vw" className="transition-transform duration-700 ease-[var(--ease-dream)] group-hover:scale-105" />
              </div>
              <div className="relative">
                <div className="text-[0.8rem] text-ink/50">{p.brand}</div>
                <div className="display mt-1 text-[2.1rem]">{p.name}</div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[1.15rem] font-semibold">{inr(p.price)}</span>
                    {p.mrp && p.mrp > p.price && <span className="text-[0.85rem] text-ink/40 line-through">{inr(p.mrp)}</span>}
                  </div>
                  <span className="grid size-11 place-items-center rounded-full bg-ink text-white transition-transform duration-500 group-hover:-rotate-45 [&_svg]:w-4">
                    <Arrow />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
