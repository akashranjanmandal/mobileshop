"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { gsap, lenisRef, MOTION, ScrollTrigger, useGSAP } from "./motion";

/** Smooth scroll + the page's two generic reveals: masked lines rise, [data-fade] blocks settle in. */
export function Shell({ children }: { children: ReactNode }) {
  useEffect(() => {
    // phones hide/show the address bar while scrolling; recalculating on each of those resizes makes the page jump
    ScrollTrigger.config({ ignoreMobileResize: true });
    // touch screens already have native momentum scrolling — smoothing on top of it fights the finger
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.13 });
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
      // reveals start the moment an element peeks into view, and are quick: content must never lag the reader
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        if (el.closest("[data-manual]")) return;
        gsap.from(el.querySelectorAll(".line > span"), {
          yPercent: 100,
          duration: 0.75,
          stagger: 0.05,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top bottom", once: true },
        });
      });
      gsap.set("[data-fade]", { opacity: 0, y: 14 });
      ScrollTrigger.batch("[data-fade]", {
        start: "top bottom",
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.6, stagger: 0.04, ease: "power3.out", overwrite: true }),
      });
    });

    // trigger positions go stale when the page height changes (photos loading, the preloader lifting):
    // re-measure whenever the document resizes, so reveals fire where the content really is
    let t = 0;
    const remeasure = () => {
      clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    };
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    addEventListener("load", remeasure);
    addEventListener("preloader:done", remeasure);
    return () => {
      ro.disconnect();
      clearTimeout(t);
      removeEventListener("load", remeasure);
      removeEventListener("preloader:done", remeasure);
    };
  });

  return <>{children}</>;
}
