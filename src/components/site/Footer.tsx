"use client";

import type { CSSProperties } from "react";
import type { Settings } from "@/lib/types";
import { scrollToHash } from "./motion";
import { Mark } from "./ui";

export function Footer({ s }: { s: Settings }) {
  const links: [string, string][] = [
    ["Story", "#story"],
    ["Phones", "#phones"],
    ["Certified Renewed", "#renewed"],
    ["Visit", "#visit"],
  ];
  return (
    <footer data-theme="dark" className="overflow-hidden bg-ink text-paper">
      <div className="px-page grid gap-10 pt-16 text-[0.9rem] sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Mark className="h-14 text-white" />
          <p className="mt-5 max-w-[18rem] text-ash">New and Certified Renewed phones in Egra. Browse here, buy in store.</p>
        </div>
        <ul className="space-y-1.5">
          {links.map(([l, h]) => (
            <li key={h}>
              <a href={h} onClick={(e) => (e.preventDefault(), scrollToHash(h))} className="opacity-70 transition-opacity hover:opacity-100">
                {l}
              </a>
            </li>
          ))}
        </ul>
        <ul className="space-y-1.5 text-ash">
          <li className="[overflow-wrap:anywhere]">{s.address}</li>
          <li>{s.hours}</li>
        </ul>
        <ul className="space-y-1.5">
          <li>
            <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="opacity-70 hover:opacity-100">
              {s.phone}
            </a>
          </li>
          <li>
            <a href={`mailto:${s.email}`} className="opacity-70 [overflow-wrap:anywhere] hover:opacity-100">
              {s.email}
            </a>
          </li>
          {s.phone2 && (
            <li>
              <a href={`tel:${s.phone2.replace(/[^\d+]/g, "")}`} className="opacity-70 hover:opacity-100">
                {s.phone2}
              </a>
            </li>
          )}
          <li className="flex gap-4 pt-2">
            {(
              [
                ["Instagram", s.instagram],
                ["Facebook", s.facebook],
                ["YouTube", s.youtube],
              ] as const
            )
              .filter(([, u]) => u)
              .map(([l, u]) => (
                <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="text-red transition-opacity hover:opacity-80">
                  {l} ↗
                </a>
              ))}
          </li>
        </ul>
      </div>
      {/* wordmark sized to the full width from its own letter count */}
      <p
        aria-hidden
        style={{ "--n": Math.max(s.store_name.length, 4) } as CSSProperties}
        className="t-mega px-page mt-16 whitespace-nowrap pb-2 text-[calc((100vw-2.8vw)/var(--n)*1.72)] leading-[0.8] text-red"
      >
        {s.store_name}
      </p>
      <div className="px-page flex justify-between border-t border-white/10 py-5 text-[0.78rem] text-ash">
        <span>© {s.store_name}</span>
        <button onClick={() => scrollToHash("#top")} className="hover:text-paper">
          Back to top
        </button>
      </div>
    </footer>
  );
}
