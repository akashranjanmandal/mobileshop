"use client";

import { useRef } from "react";
import { gsap, lenisRef, MOTION, useGSAP } from "./motion";

/** Two rows of brand names drifting in opposite directions; scroll speed pushes them faster. */
export function Brands({ brands }: { brands: string[] }) {
  const root = useRef<HTMLElement>(null);
  const list = brands.length >= 4 ? brands : ["Apple", "Samsung", "OnePlus", "Google Pixel", "Vivo", "Oppo", "Xiaomi", "Nothing", "Realme", "Motorola", "iQOO", "Poco"];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]", root.current);
        const tweens = rows.map((r, i) =>
          gsap.fromTo(r, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 40, ease: "none", repeat: -1 }),
        );
        let speed = 1;
        const boost = () => {
          speed += (1 + Math.min(Math.abs(lenisRef.current?.velocity ?? 0) / 8, 4) - speed) * 0.08;
          tweens.forEach((t) => t.timeScale(speed));
        };
        gsap.ticker.add(boost);
        return () => gsap.ticker.remove(boost);
      });
    },
    { scope: root },
  );

  const row = (outline: boolean) => (
    <>
      {[0, 1].map((k) => (
        <span key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
          {list.map((b) => (
            <span key={b} className="display flex items-center whitespace-nowrap px-6 text-[clamp(3rem,8vw,9rem)] md:px-10">
              <span className={outline ? "outline-text text-ink/60" : ""}>{b}</span>
              <span className={`ml-12 size-3 rounded-full md:ml-20 ${outline ? "bg-red" : "bg-blue"}`} />
            </span>
          ))}
        </span>
      ))}
    </>
  );

  return (
    <section ref={root} aria-label="Brands we stock" className="relative overflow-hidden bg-paper py-16 md:py-24">
      <p data-reveal className="eyebrow wrap mb-8 text-ink/45">
        Every name you trust · and a few you&apos;ll love
      </p>
      <div data-row className="marquee">{row(false)}</div>
      <div data-row className="marquee mt-2">{row(true)}</div>
    </section>
  );
}
