"use client";

import { useRef } from "react";
import type { Settings } from "@/lib/types";
import { gsap, MOTION, useGSAP } from "./motion";
import { Phone, Wallpaper } from "./Phone";
import { Btn, Split } from "./ui";

export function Hero({ s, brands }: { s: Settings; brands: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const q = gsap.utils.selector(root);
        // phones rise in once the curtain lifts
        const intro = () =>
          gsap.from(q("[data-phone]"), { y: 160, rotateZ: (i) => (i ? 18 : -14), opacity: 0, duration: 1.8, stagger: 0.12, ease: "expo.out" });
        window.addEventListener("intro:done", intro, { once: true });

        gsap.to(q("[data-float]"), { y: "-=18", duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.8 });
        gsap.to(q(".orb"), { x: "random(-80,80)", y: "random(-60,60)", duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, repeatRefresh: true });

        // scroll: copy drifts up faster than the phones, clouds part
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(q("[data-copy]"), { yPercent: -30, opacity: 0, ease: "none", scrollTrigger: st });
        gsap.to(q("[data-stage]"), { yPercent: 18, rotateX: 18, scale: 0.92, ease: "none", scrollTrigger: st });
        gsap.to(q(".cloud-l"), { xPercent: -60, ease: "none", scrollTrigger: st });
        gsap.to(q(".cloud-r"), { xPercent: 60, ease: "none", scrollTrigger: st });

        // pointer: the whole stage leans toward you
        const stage = q("[data-tilt]")[0];
        const rx = gsap.quickTo(stage, "rotateX", { duration: 1.2, ease: "power3" });
        const ry = gsap.quickTo(stage, "rotateY", { duration: 1.2, ease: "power3" });
        const move = (e: PointerEvent) => {
          rx((0.5 - e.clientY / innerHeight) * 14);
          ry((e.clientX / innerWidth - 0.5) * 22);
        };
        window.addEventListener("pointermove", move);
        return () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("intro:done", intro);
        };
      });
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className="sky grain relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-28 md:pt-32">
      <div className="orb left-[-10%] top-[10%] size-[38rem] bg-blue-soft" />
      <div className="orb right-[-12%] top-[30%] size-[32rem] bg-red-soft" />
      <div className="orb bottom-[-20%] left-[30%] size-[30rem] bg-[#c9b8ff]" />
      <div className="cloud cloud-l bottom-[6%] left-[-8%] h-40 w-[55%]" />
      <div className="cloud cloud-r bottom-[-4%] right-[-10%] h-48 w-[60%]" />

      <div className="wrap relative grid flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div data-copy className="relative z-10 min-w-0">
          <p data-reveal className="glass mb-8 inline-flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-[0.82rem]">
            <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[0.65rem] tracking-widest text-white">IN STORE</span>
            New &amp; Certified Renewed phones
          </p>
          <h1 data-split className="display text-[clamp(3.3rem,7.6vw,10.5rem)]">
            <Split text={s.hero_title} />
          </h1>
          <p data-reveal className="mt-8 max-w-[34rem] text-[1.08rem] leading-relaxed text-ink/65">
            {s.hero_sub}
          </p>
          <div data-reveal className="mt-10 flex flex-wrap gap-3">
            <Btn href="#shelf">Explore phones</Btn>
            <Btn href="#visit" variant="ghost">
              Find the store
            </Btn>
          </div>
        </div>

        <div data-stage className="relative h-[32rem] [perspective:1400px] sm:h-[38rem] lg:h-[46rem]">
          <div data-tilt className="absolute inset-0 grid place-items-center text-[clamp(10px,1.05vw,34px)] [transform-style:preserve-3d]">
            <div data-phone className="absolute translate-x-[52%] -translate-y-[6%] [transform-style:preserve-3d]">
              <div data-float className="[transform-style:preserve-3d]">
                <Phone accent="#ff2d4f" className="[transform:translateZ(-18em)_rotateY(196deg)_rotateZ(-8deg)]" />
              </div>
            </div>
            <div data-phone className="absolute -translate-x-[28%] [transform-style:preserve-3d]">
              <div data-float className="[transform-style:preserve-3d]">
                <Phone className="[transform:rotateY(-16deg)_rotateZ(5deg)]" screen={<Wallpaper sub={s.store_name} />} />
              </div>
            </div>
            <div className="absolute bottom-[4%] h-10 w-[70%] rounded-[50%] bg-ink/25 blur-2xl" />
          </div>
        </div>
      </div>

      <div className="wrap relative z-10 grid grid-cols-3 gap-4 border-t border-ink/10 py-6 md:flex md:items-center md:gap-14">
        {[
          [s.years + "+", "years on the high street"],
          [Number(s.customers).toLocaleString("en-IN") + "+", "happy customers"],
          [String(Math.max(brands, 1)) + "+", "brands on our shelves"],
        ].map(([n, l]) => (
          <div key={l} data-reveal>
            <div className="display text-[clamp(1.8rem,3vw,3rem)]">{n}</div>
            <div className="text-[0.78rem] text-ink/55">{l}</div>
          </div>
        ))}
        <div data-reveal className="eyebrow ml-auto hidden items-center gap-3 text-ink/50 md:flex">
          Scroll to begin the story
          <span className="relative h-10 w-px overflow-hidden bg-ink/15">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[drip_1.8s_var(--ease-dream)_infinite] bg-red" />
          </span>
        </div>
      </div>
    </section>
  );
}

