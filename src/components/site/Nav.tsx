"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, lenisRef, scrollToHash, useGSAP } from "./motion";
import { Btn, Logo } from "./ui";

const LINKS = [
  ["Story", "#story"],
  ["Phones", "#shelf"],
  ["Renewed", "#renewed"],
  ["Visit", "#visit"],
] as const;

export function Nav({ name }: { name: string }) {
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  // hide on the way down, return on the way up
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const hide = y > 200 && y > last && !open;
      gsap.to(bar.current, { yPercent: hide ? -160 : 0, duration: 0.7, ease: "expo.out", overwrite: "auto" });
      bar.current?.toggleAttribute("data-scrolled", y > 40);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  // which section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive("#" + e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    LINKS.forEach(([, h]) => {
      const el = document.querySelector(h);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const { contextSafe } = useGSAP({ scope: menu });
  const toggle = contextSafe((next: boolean) => {
    setOpen(next);
    const el = menu.current!;
    if (next) {
      lenisRef.current?.stop();
      gsap.set(el, { display: "flex" });
      gsap.fromTo(el, { clipPath: "circle(0% at 92% 4%)" }, { clipPath: "circle(150% at 92% 4%)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(el.querySelectorAll(".mask > span"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, delay: 0.3, ease: "expo.out" });
    } else {
      lenisRef.current?.start();
      gsap.to(el, { clipPath: "circle(0% at 92% 4%)", duration: 0.7, ease: "expo.inOut", onComplete: () => void gsap.set(el, { display: "none" }) });
    }
  });

  const go = (h: string) => {
    if (open) toggle(false);
    setTimeout(() => scrollToHash(h), open ? 350 : 0);
  };

  return (
    <>
      <header
        ref={bar}
        className="group fixed inset-x-0 top-3 z-50 md:top-5"
      >
        <nav className="wrap flex items-center justify-between rounded-full px-2 py-2 pl-5 transition-[background,box-shadow,backdrop-filter] duration-700 group-data-[scrolled]:glass">
          <a href="#top" onClick={(e) => (e.preventDefault(), go("#top"))} aria-label={`${name} home`}>
            <Logo name={name} />
          </a>
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map(([label, h]) => (
              <li key={h}>
                <a
                  href={h}
                  onClick={(e) => (e.preventDefault(), go(h))}
                  className="relative rounded-full px-4 py-2 text-[0.9rem] text-ink/70 transition-colors hover:text-ink aria-[current=true]:text-ink"
                  aria-current={active === h}
                >
                  {label}
                  <span className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-red transition-all duration-500 ${active === h ? "scale-100 opacity-100" : "scale-0 opacity-0"}`} />
                </a>
              </li>
            ))}
          </ul>
          <div className="hidden md:block">
            <Btn href="#visit">Visit the store</Btn>
          </div>
          <button
            className="relative z-[60] grid size-12 place-items-center rounded-full bg-ink text-white md:hidden"
            onClick={() => toggle(!open)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`} />
            <span className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`} />
          </button>
        </nav>
      </header>

      <div ref={menu} id="mobile-menu" className="sky grain fixed inset-0 z-40 hidden flex-col justify-between px-6 pb-10 pt-28 md:hidden" inert={!open}>
        <ul className="space-y-1">
          {LINKS.map(([label, h], i) => (
            <li key={h}>
              <a href={h} onClick={(e) => (e.preventDefault(), go(h))} className="display flex items-baseline gap-4 text-[3.6rem]">
                <span className="eyebrow text-ink/40">0{i + 1}</span>
                <span className="mask">
                  <span>{i % 2 ? <em>{label}</em> : label}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <Btn href="#visit" onClick={() => toggle(false)}>
          Visit the store
        </Btn>
      </div>
    </>
  );
}
