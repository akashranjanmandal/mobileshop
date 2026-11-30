"use client";

import type { PointerEvent } from "react";
import type { Settings } from "@/lib/types";
import { scrollToHash } from "./motion";
import { Logo } from "./ui";

export function Footer({ s }: { s: Settings }) {
  // the giant wordmark fills with colour wherever the pointer is
  const light = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--fx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--fy", `${e.clientY - r.top}px`);
  };
  const links: [string, string][] = [
    ["Story", "#story"],
    ["Phones", "#shelf"],
    ["Certified Renewed", "#renewed"],
    ["Visit", "#visit"],
  ];

  return (
    <footer className="relative overflow-hidden bg-ink pt-20 text-white">
      <div className="wrap grid gap-12 border-b border-white/10 pb-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo name={s.store_name} light />
          <p className="mt-6 max-w-sm text-white/50">New and Certified Renewed phones from every brand worth holding. Browse here, buy in store.</p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow mb-5 text-white/35">Explore</p>
          <ul className="space-y-3">
            {links.map(([l, h]) => (
              <li key={h}>
                <a href={h} onClick={(e) => (e.preventDefault(), scrollToHash(h))} className="group inline-flex items-center gap-2 text-white/75 transition hover:text-white">
                  <span className="h-px w-0 bg-red transition-all duration-500 group-hover:w-5" />
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow mb-5 text-white/35">Store</p>
          <ul className="space-y-3 text-white/75">
            <li>{s.address}</li>
            <li>{s.hours}</li>
            <li>
              <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">
                {s.phone}
              </a>
            </li>
            {s.instagram && (
              <li>
                <a href={s.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  Instagram ↗
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div
        onPointerMove={light}
        className="group relative select-none py-6 [--fx:50%] [--fy:50%]"
        aria-hidden
      >
        <div className="display outline-text whitespace-nowrap text-center text-[clamp(4rem,15.5vw,22rem)] leading-[0.85] text-white/25">{s.store_name}</div>
        <div className="display pointer-events-none absolute inset-0 whitespace-nowrap py-6 text-center text-[clamp(4rem,15.5vw,22rem)] leading-[0.85] opacity-0 transition-opacity duration-500 [background:linear-gradient(100deg,#2a4bff,#7c5cff,#ff2d4f)] [-webkit-background-clip:text] [background-clip:text] [color:transparent] [mask-image:radial-gradient(18rem_circle_at_var(--fx)_var(--fy),black,transparent)] group-hover:opacity-100">
          {s.store_name}
        </div>
      </div>

      <div className="wrap flex flex-col justify-between gap-3 border-t border-white/10 py-6 text-[0.8rem] text-white/40 sm:flex-row">
        <span>© {s.store_name}. Prices and availability may change.</span>
        <button onClick={() => scrollToHash("#top")} className="text-left hover:text-white">
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
