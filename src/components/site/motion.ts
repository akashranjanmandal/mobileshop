"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
export const lenisRef: { current: Lenis | null } = { current: null };
export const REDUCED = "(prefers-reduced-motion: reduce)";
export const MOTION = "(prefers-reduced-motion: no-preference)";

export function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  const NAV_H = document.querySelector("header")?.offsetHeight ?? 72;
  if (lenisRef.current) lenisRef.current.scrollTo(el, { offset: -NAV_H, duration: 1.2 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - NAV_H, behavior: "smooth" });
}

/**
 * Freeze the page behind a menu or sheet. iOS Safari ignores overflow:hidden for touch scrolling,
 * so the body is pinned in place and the exact scroll position is restored on release.
 */
let lockedAt = -1;
export function lockScroll() {
  if (lockedAt >= 0) return;
  lockedAt = scrollY;
  lenisRef.current?.stop();
  Object.assign(document.body.style, { position: "fixed", top: `-${lockedAt}px`, left: "0", right: "0" });
}
export function unlockScroll() {
  if (lockedAt < 0) return;
  Object.assign(document.body.style, { position: "", top: "", left: "", right: "" });
  window.scrollTo(0, lockedAt);
  lockedAt = -1;
  lenisRef.current?.start();
}
