"use client";

import { useEffect, useRef } from "react";
import { gsap, lenisRef } from "./motion";
import { Chevrons } from "./Chevrons";
import { Mark } from "./ui";

/**
 * Covers the page until the fonts are in and the 3D phone has drawn its first frame,
 * then lifts like a curtain. Server-rendered, so it is there from the very first paint.
 */
export function Preloader({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    lenisRef.current?.stop();
    const num = el.querySelector<HTMLElement>("[data-num]")!;
    const bar = el.querySelector<HTMLElement>("[data-bar]")!;
    const shown = { v: 0 };
    const render = () => {
      num.textContent = String(Math.round(shown.v)).padStart(3, "0");
      bar.style.transform = `scaleX(${shown.v / 100})`;
    };

    gsap.from(el.querySelectorAll(".line > span"), { yPercent: 105, duration: 1.1, stagger: 0.06, ease: "expo.out" });
    // creep toward 90% while things load, so it always feels alive
    const creep = gsap.to(shown, { v: 90, duration: 6, ease: "power2.out", onUpdate: render });

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      creep.kill();
      gsap
        .timeline({
          onComplete: () => {
            el.style.display = "none";
            html.style.overflow = "";
            lenisRef.current?.start();
          },
        })
        .to(shown, { v: 100, duration: 0.5, ease: "power2.out", onUpdate: render })
        .to(el.querySelectorAll(".line > span, [data-foot]"), { yPercent: -105, opacity: 0, duration: 0.6, stagger: 0.03, ease: "expo.in" }, "+=0.1")
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.15")
        .add(() => {
          html.dataset.loaded = "1";
          dispatchEvent(new Event("preloader:done"));
        }, "-=0.55");
    };

    const minTime = new Promise((r) => setTimeout(r, 1300));
    const scene = new Promise<void>((r) => {
      addEventListener("scene:ready", () => r(), { once: true });
      setTimeout(r, 7000); // no WebGL or a very slow phone: don't hold the page hostage
    });
    Promise.all([document.fonts.ready, scene, minTime]).then(finish);
    const failsafe = setTimeout(finish, 9000);
    return () => clearTimeout(failsafe);
  }, []);

  return (
    <div ref={root} data-theme="red" className="preloader px-page fixed inset-0 z-[100] flex flex-col justify-between bg-red pb-6 pt-6 text-white [clip-path:inset(0_0_0_0)]" aria-hidden>
      <Chevrons className="pointer-events-none absolute right-[4%] top-1/2 h-[110%] w-auto -translate-y-1/2 opacity-80 max-md:right-[-30%]" />
      <span className="line">
        <span className="flex items-center gap-3">
          <span className="t-label text-white">New &amp; Certified Renewed · Egra</span>
        </span>
      </span>
      <p className="line relative" aria-label={name}>
        <span>
          <Mark className="h-[clamp(6rem,22vw,18rem)] text-white" />
        </span>
      </p>
      <div data-foot className="relative">
        <div className="flex items-end justify-between">
          <span className="t-label text-white">Opening the showroom</span>
          <span data-num className="tnum text-[clamp(1.5rem,3vw,2.5rem)] leading-none">
            000
          </span>
        </div>
        <div className="mt-4 h-px w-full bg-white/25">
          <div data-bar className="h-full origin-left scale-x-0 bg-white" />
        </div>
      </div>
    </div>
  );
}
