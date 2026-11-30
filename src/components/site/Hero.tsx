"use client";

import { useRef } from "react";
import type { Settings } from "@/lib/types";
import { Halftone } from "./halftone";
import { gsap, MOTION, REDUCED, useGSAP } from "./motion";
import { Lines, Pill } from "./ui";

/** Cinematic opener: the hero phone appears as a breathing dot field, then scatters as you scroll on. */
export function Hero({ s, image }: { s: Settings; image?: number }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      const ht = new Halftone(canvas.current!, 0.82);
      ht.load(image ? `/img/${image}` : undefined);
      const mm = gsap.matchMedia();
      mm.add(REDUCED, () => {
        ht.intro = 1;
        ht.breathe = false;
        ht.draw();
      });
      mm.add(MOTION, () => {
        // only animate while on screen
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? ht.start() : ht.stop()));
        io.observe(root.current!);
        const move = (e: PointerEvent) => ht.pointer(e.clientX, e.clientY);
        window.addEventListener("pointermove", move);

        gsap.to(ht, { intro: 1, duration: 2.8, ease: "power2.out", delay: 0.2 });
        gsap.from("[data-hero-line] .line > span", { yPercent: 105, duration: 1.4, stagger: 0.09, ease: "expo.out", delay: 0.5 });
        gsap.from("[data-hero-in]", { opacity: 0, y: 12, duration: 1.2, stagger: 0.08, ease: "expo.out", delay: 1.1 });

        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
          .to(ht, { scatter: 0.55, fade: 0.9, ease: "power1.in" }, 0)
          .to("[data-hero-copy]", { yPercent: -40, opacity: 0, ease: "none" }, 0);

        return () => {
          io.disconnect();
          window.removeEventListener("pointermove", move);
        };
      });
      return () => ht.destroy();
    },
    { scope: root },
  );

  const words = s.hero_title.split(" ");
  const mid = Math.ceil(words.length / 2);

  return (
    <section id="top" ref={root} data-manual className="relative h-[100svh] min-h-[34rem] overflow-hidden bg-ink text-paper">
      <div className="absolute inset-x-0 bottom-[8%] top-[40%] md:inset-0">
        <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(10,10,11,0.75))]" />

      <div data-hero-copy className="px-page relative flex h-full flex-col justify-between pb-6 pt-[22svh] md:pt-[26svh]">
        <div className="max-w-[26rem]">
          <h1 data-hero-line className="text-[clamp(1.6rem,2.2vw,2.6rem)] leading-[1.12] tracking-[-0.025em]">
            <Lines lines={[words.slice(0, mid).join(" "), words.slice(mid).join(" ")]} />
          </h1>
          <p data-hero-in className="mt-5 max-w-[22rem] text-[0.95rem] leading-relaxed text-ash">
            {s.hero_sub}
          </p>
        </div>

        <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-3">
          <p data-hero-in className="t-label text-ash">
            <span className="dot-new">New</span>
            <span className="mx-3 opacity-40">/</span>
            <span className="dot-renewed">Certified Renewed</span>
          </p>
          <p data-hero-in className="t-label hidden justify-self-center text-ash md:block">
            Scroll
          </p>
          <div data-hero-in className="flex gap-2 justify-self-end">
            <Pill href="#phones">Explore phones</Pill>
          </div>
        </div>
      </div>
    </section>
  );
}
