"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, lenisRef, MOTION, ScrollTrigger, useGSAP } from "./motion";

/** Smooth scroll, intro curtain, cursor and every generic scroll reveal on the page. */
export function Shell({ name, children }: { name: string; children: ReactNode }) {
  const curtain = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.4 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // intro curtain — once per browser session
  useGSAP(() => {
    const el = curtain.current!;
    const skip = sessionStorage.getItem("intro") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (skip) {
      gsap.set(el, { display: "none" });
      setIntroDone(true);
      return;
    }
    sessionStorage.setItem("intro", "1");
    lenisRef.current?.stop();
    const count = { v: 0 };
    const num = el.querySelector<HTMLElement>("[data-count]")!;
    gsap
      .timeline({
        onComplete: () => {
          gsap.set(el, { display: "none" });
          lenisRef.current?.start();
        },
      })
      .from(el.querySelectorAll(".mask > span"), { yPercent: 110, duration: 0.9, stagger: 0.04, ease: "expo.out" })
      .to(count, { v: 100, duration: 1.1, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(count.v)).padStart(3, "0")) }, 0)
      .to(el.querySelector("[data-bar]"), { scaleX: 1, duration: 1.1, ease: "power2.inOut" }, 0)
      .to(el.querySelectorAll(".mask > span"), { yPercent: -110, duration: 0.6, stagger: 0.02, ease: "expo.in" }, 1.2)
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, 1.45)
      .add(() => setIntroDone(true), 1.75);
  });

  // generic reveals: [data-split] headings rise word by word, [data-reveal] blocks float up
  useGSAP(
    () => {
      if (!introDone) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          gsap.from(el.querySelectorAll(".mask > span"), {
            yPercent: 115,
            rotate: 4,
            duration: 1.2,
            stagger: 0.06,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
        ScrollTrigger.batch("[data-reveal]", {
          start: "top 90%",
          once: true,
          onEnter: (els) => gsap.fromTo(els, { y: 50, opacity: 0, filter: "blur(8px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, stagger: 0.09, ease: "expo.out", overwrite: true }),
        });
        gsap.set("[data-reveal]", { opacity: 0 });
      });
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("intro:done"));
    },
    { dependencies: [introDone] },
  );

  // cursor ring: follows with lag, swells over anything clickable
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cursor.current!;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      el.classList.add("is-live");
      el.classList.toggle("is-hover", !!(e.target as Element).closest("a,button,[role=button],input,select,textarea,label"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <>
      <div
        ref={curtain}
        className="night fixed inset-0 z-[90] flex flex-col items-center justify-center gap-8 [clip-path:inset(0_0_0_0)]"
        aria-hidden
      >
        <div className="display text-[clamp(3rem,10vw,9rem)] text-white">
          {name.split(" ").map((w, i) => (
            <span key={i} className="mask mr-[0.25em]">
              <span>{i === 1 ? <em>{w}</em> : w}</span>
            </span>
          ))}
        </div>
        <div className="flex w-56 items-center gap-4">
          <span className="h-px flex-1 bg-white/15">
            <span data-bar className="block h-full origin-left scale-x-0 bg-gradient-to-r from-blue to-red" />
          </span>
          <span data-count className="eyebrow text-white/60">
            000
          </span>
        </div>
      </div>
      <div ref={cursor} className="cursor hidden md:block" aria-hidden />
      {children}
    </>
  );
}
