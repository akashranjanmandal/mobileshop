"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { gsap, lenisRef, MOTION, ScrollTrigger, useGSAP } from "./motion";

/** Smooth scroll + the page's two generic reveals: masked lines rise, [data-fade] blocks settle in. */
export function Shell({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09 });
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

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        if (el.closest("[data-manual]")) return;
        gsap.from(el.querySelectorAll(".line > span"), {
          yPercent: 105,
          duration: 1.3,
          stagger: 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      gsap.set("[data-fade]", { opacity: 0, y: 24 });
      ScrollTrigger.batch("[data-fade]", {
        start: "top 92%",
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.07, ease: "expo.out" }),
      });
    });
  });

  return <>{children}</>;
}
