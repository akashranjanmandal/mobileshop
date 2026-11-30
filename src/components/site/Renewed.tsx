"use client";

import { useRef } from "react";
import { GRADES } from "@/lib/types";
import { gsap, MOTION, useGSAP } from "./motion";
import { Btn, Split } from "./ui";
import { tilt, untilt } from "./tilt";

const CHECKS = [
  ["Display", "Dead pixels, touch grid, brightness, true-tone"],
  ["Battery", "Health %, charge cycles, heat under load"],
  ["Cameras", "Every lens, focus, stabilisation, flash"],
  ["Audio", "Speakers, earpiece, all microphones"],
  ["Sensors", "Face / fingerprint, proximity, gyro, NFC"],
  ["Body & ports", "Buttons, frame, SIM tray, charging port"],
];

export function Renewed({ warranty }: { warranty: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const num = root.current!.querySelector<HTMLElement>("[data-n]")!;
        const o = { v: 0 };
        gsap.to(o, {
          v: 32,
          duration: 2.2,
          ease: "power3.out",
          onUpdate: () => (num.textContent = String(Math.round(o.v))),
          scrollTrigger: { trigger: num, start: "top 80%", once: true },
        });
        gsap.from("[data-check]", {
          x: -30,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-checks]", start: "top 80%", once: true },
        });
        gsap.from("[data-tick]", { scale: 0, rotate: -90, stagger: 0.08, duration: 0.8, delay: 0.3, ease: "back.out(3)", scrollTrigger: { trigger: "[data-checks]", start: "top 80%", once: true } });
        gsap.to("[data-ring]", { rotate: 360, duration: 30, ease: "none", repeat: -1 });
      });
    },
    { scope: root },
  );

  return (
    <section id="renewed" ref={root} className="sky grain relative overflow-hidden py-24 md:py-36">
      <div className="orb right-[-10%] top-[5%] size-[30rem] bg-red-soft" />
      <div className="orb bottom-[0%] left-[-10%] size-[28rem] bg-blue-soft" />
      <div className="wrap relative">
        <p data-reveal className="eyebrow mb-6 flex items-center gap-3 text-red">
          <span className="size-2 rounded-full bg-red" /> Certified Renewed
        </p>
        <h2 data-split className="display max-w-[14ch] text-[clamp(3rem,8vw,10rem)]">
          <Split text="Renewed. *Not* just used." />
        </h2>

        <div className="mt-16 grid gap-12 lg:mt-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div data-reveal className="relative grid aspect-square max-w-[30rem] place-items-center">
            <svg data-ring viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
              <defs>
                <linearGradient id="rg" x1="0" x2="1">
                  <stop offset="0" stopColor="#2a4bff" />
                  <stop offset="1" stopColor="#ff2d4f" />
                </linearGradient>
                <path id="circ" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" />
              </defs>
              <circle cx="100" cy="100" r="96" fill="none" stroke="url(#rg)" strokeWidth="0.6" />
              <text className="fill-ink/50 font-mono text-[7px] tracking-[0.3em]">
                <textPath href="#circ">TESTED BY HAND · TESTED BY HAND · TESTED BY HAND · TESTED BY HAND ·</textPath>
              </text>
            </svg>
            <div className="glass grid aspect-square w-[68%] place-items-center rounded-full text-center">
              <div>
                <div data-n className="display text-[clamp(6rem,14vw,13rem)] leading-none">
                  32
                </div>
                <div className="eyebrow mt-2 text-ink/50">point check</div>
              </div>
            </div>
          </div>

          <div>
            <ul data-checks className="divide-y divide-ink/10 border-y border-ink/10">
              {CHECKS.map(([t, d]) => (
                <li key={t} data-check className="flex items-center gap-5 py-5">
                  <span data-tick className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue to-red text-white">
                    <svg viewBox="0 0 16 16" className="w-3.5" fill="none" aria-hidden>
                      <path d="m3 8.5 3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span className="text-[1.25rem] font-medium tracking-tight">{t}</span>
                  <span className="ml-auto hidden max-w-[18rem] text-right text-[0.9rem] text-ink/55 sm:block">{d}</span>
                </li>
              ))}
            </ul>
            <div data-reveal className="mt-8 flex flex-wrap gap-2">
              {[`${warranty} store warranty`, "Bill & box", "Data wiped securely", "Try before you pay"].map((x) => (
                <span key={x} className="chip bg-white/60">
                  {x}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-5 md:grid-cols-3 lg:mt-28">
          {GRADES.map((g, i) => (
            <div key={g.name} data-reveal>
            <article onPointerMove={tilt} onPointerLeave={untilt} className="card glass h-full p-8 lg:p-10">
              <div className="lift">
                <div className="flex items-center justify-between">
                  <span className="eyebrow text-ink/45">Grade 0{i + 1}</span>
                  <span className={`size-3 rounded-full ${["bg-blue", "bg-[#7c5cff]", "bg-red"][i]}`} />
                </div>
                <h3 className="display mt-10 text-[clamp(3rem,4.5vw,5rem)]">{g.name}</h3>
                <p className="mt-4 text-ink/60">{g.line}</p>
              </div>
            </article>
            </div>
          ))}
        </div>
        <div data-reveal className="mt-12 flex justify-center">
          <Btn href="#shelf" variant="ghost">
            See renewed phones
          </Btn>
        </div>
      </div>
    </section>
  );
}
