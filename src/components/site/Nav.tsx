"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, lockScroll, scrollToHash, unlockScroll } from "./motion";
import { Mark, Pill } from "./ui";

const LINKS = [
  ["Story", "#story"],
  ["Phones", "#phones"],
  ["Renewed", "#renewed"],
  ["Visit", "#visit"],
] as const;

/** Inverts over whatever is beneath it (mix-blend difference), so it reads on ink and bone alike. */
export function Nav({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("red"); // the page opens on the red stage
  const dark = theme !== "light";

  // take the colour of whichever section sits under the bar
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = document.elementsFromPoint(innerWidth / 2, 30).find((n) => !n.closest("header"))?.closest<HTMLElement>("[data-theme]");
      if (el) setTheme(el.dataset.theme ?? "light");
    };
    const onScroll = () => (raf ||= requestAnimationFrame(check));
    check();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("preloader:done", check);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("preloader:done", check);
    };
  }, []);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = (next: boolean) => {
    setOpen(next);
    const el = panel.current!;
    if (next) {
      lockScroll();
      gsap.set(el, { display: "flex" });
      gsap.fromTo(el, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.8, ease: "expo.inOut" });
      gsap.fromTo(el.querySelectorAll(".line > span"), { yPercent: 105 }, { yPercent: 0, duration: 0.9, stagger: 0.05, delay: 0.25, ease: "expo.out" });
    } else {
      unlockScroll();
      gsap.to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.6, ease: "expo.inOut", onComplete: () => void gsap.set(el, { display: "none" }) });
    }
  };

  const go = (h: string) => {
    if (open) toggle(false);
    setTimeout(() => scrollToHash(h), open ? 300 : 0);
  };

  return (
    <>
      <header className={`px-page pointer-events-none fixed inset-x-0 top-0 z-50 grid h-[4.5rem] grid-cols-[1fr_auto_1fr] items-center border-b backdrop-blur-md transition-[background-color,color,border-color] duration-500 ${open ? "border-ink/10 bg-paper text-ink" : theme === "red" ? "border-white/15 bg-red/95 text-paper" : dark ? "border-white/10 bg-ink/95 text-paper" : "border-ink/10 bg-paper/95 text-ink"}`}>
        <a href="#top" onClick={(e) => (e.preventDefault(), go("#top"))} className="pointer-events-auto flex items-center gap-2.5 justify-self-start text-[0.95rem] tracking-tight" aria-label={`${name}, back to top`}>
          <Mark className={`h-9 md:h-11 ${dark && !open ? "text-white" : "text-red"}`} />
        </a>
        <nav aria-label="Primary" className="pointer-events-auto hidden gap-7 text-[0.88rem] md:flex">
          {LINKS.map(([l, h]) => (
            <a key={h} href={h} onClick={(e) => (e.preventDefault(), go(h))} className={`transition-opacity hover:opacity-100 ${dark ? "opacity-95" : "opacity-70"}`}>
              {l}
            </a>
          ))}
        </nav>
        <div className="pointer-events-auto col-start-3 flex gap-2 justify-self-end">
          <span className="hidden gap-2 md:inline-flex">
            <Pill href="#shelf" variant="line">
              Explore phones
            </Pill>
            <Pill href="#visit" variant={dark ? "solid" : "red"}>
              Visit the store
            </Pill>
          </span>
          <button onClick={() => toggle(!open)} aria-expanded={open} aria-controls="menu" className="pill pill-line h-[44px] min-w-[44px] px-5 md:hidden">
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      <div ref={panel} id="menu" inert={!open} className="px-page fixed inset-0 z-40 hidden flex-col justify-between bg-paper pb-8 pt-24 text-ink">
        <ul>
          {LINKS.map(([l, h], i) => (
            <li key={h} className="border-b border-ink/10">
              <a href={h} onClick={(e) => (e.preventDefault(), go(h))} className="flex items-baseline justify-between py-4">
                <span className="line t-display text-[3.2rem]">
                  <span>{l}</span>
                </span>
                <span className="t-label text-ash">0{i + 1}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="grid gap-2">
          <Pill href="#shelf" onClick={() => toggle(false)} variant="red" className="w-full justify-center !h-12">
            Explore phones
          </Pill>
          <Pill href="#visit" onClick={() => toggle(false)} variant="line" className="w-full justify-center !h-12">
            Visit the store
          </Pill>
          <p className="t-label mt-3 text-ash">New &amp; Certified Renewed · Buy in store</p>
        </div>
      </div>
    </>
  );
}
