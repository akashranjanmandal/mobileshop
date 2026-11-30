"use client";

import { useRef, useState } from "react";
import { GRADES, type Product } from "@/lib/types";
import { Halftone } from "./halftone";
import { gsap, MOTION, REDUCED, useGSAP } from "./motion";
import { Pill } from "./ui";

const FIT = 0.7; // halftone fit; the resolved photo uses the matching inset (1 - FIT) / 2

/** Pinned four-step story. One phone, seen four ways: chosen, inspected, graded, yours. */
export function Story({ products, image, warranty }: { products: Product[]; image?: number; warranty: string }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);

  const brands = Object.entries(products.reduce<Record<string, number>>((m, p) => ((m[p.brand] = (m[p.brand] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7);

  const STEPS = [
    { title: "Every brand, one counter.", sub: "Flagships, everyday phones and the clever ones in between — side by side, ready to hold." },
    { title: "Inspected by hand.", sub: "Every Certified Renewed phone passes a 32-point check before it reaches our shelf." },
    { title: "Graded, honestly.", sub: "Superb, Excellent or Good. You know exactly what you are buying, before you pay." },
    { title: "Then it’s yours.", sub: `Walk in, try it, take it home with a bill and a ${warranty} store warranty.` },
  ];

  useGSAP(
    () => {
      const ht = new Halftone(canvas.current!, FIT);
      ht.colour = true;
      ht.load(image ? `/img/${image}` : undefined);
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(REDUCED, () => {
        // no pinning: show the final frame only
        ht.intro = 1;
        ht.breathe = false;
        ht.draw();
        gsap.set(q("[data-step]").slice(0, 3), { autoAlpha: 0 });
        gsap.set(q("[data-o0], [data-o1], [data-o3]"), { autoAlpha: 0 });
      });

      mm.add(MOTION, () => {
        const io = new IntersectionObserver(([e]) => (e.isIntersecting ? ht.start() : ht.stop()));
        io.observe(root.current!);
        const move = (e: PointerEvent) => ht.pointer(e.clientX, e.clientY);
        window.addEventListener("pointermove", move);

        const panels = q("[data-step]");
        gsap.set(panels.slice(1), { autoAlpha: 0 });
        gsap.set(q("[data-o1], [data-o2], [data-o3]"), { autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 0.6 },
          scrollTrigger: {
            trigger: q("[data-pin]")[0],
            start: "top top",
            end: "+=380%",
            pin: true,
            scrub: 0.8,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.3, max: 0.8 }, ease: "power2.inOut" },
            onUpdate: (st) => setStep(Math.min(3, Math.floor(st.progress * 3.999 + 0.12))),
          },
        });
        const swap = (a: number, b: number, at: string) =>
          tl.to(panels[a].querySelectorAll(".line > span, [data-sub]"), { yPercent: -110, opacity: 0, stagger: 0.03, duration: 0.4 }, at)
            .set(panels[a], { autoAlpha: 0 }, `${at}+=0.4`)
            .set(panels[b], { autoAlpha: 1 }, `${at}+=0.35`)
            .fromTo(panels[b].querySelectorAll(".line > span, [data-sub]"), { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: "expo.out" }, `${at}+=0.4`);

        tl.addLabel("s0")
          .to(ht, { intro: 1, duration: 1, ease: "power2.out" }, 0)
          .fromTo(q("[data-o0] [data-row]"), { opacity: 0, x: 20 }, { opacity: 1, x: 0, stagger: 0.06, duration: 0.5 }, 0.2)
          .to({}, { duration: 0.4 })
          // 1: inspection — brands out, scan sweeps, call-outs land
          .addLabel("t1")
          .to(q("[data-o0]"), { autoAlpha: 0, duration: 0.4 }, "t1");
        swap(0, 1, "t1");
        tl.set(q("[data-o1]"), { autoAlpha: 1 }, "t1+=0.3")
          .fromTo(q("[data-scan]"), { top: "12%", opacity: 0 }, { top: "88%", opacity: 1, duration: 1.2, ease: "none" }, "t1+=0.3")
          .to(q("[data-scan]"), { opacity: 0, duration: 0.2 }, "t1+=1.4")
          .fromTo(q("[data-callout]"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, stagger: 0.18, duration: 0.4 }, "t1+=0.45")
          .addLabel("s1")
          .to({}, { duration: 0.4 })
          // 2: grade — callouts out, the number arrives
          .addLabel("t2")
          .to(q("[data-o1]"), { autoAlpha: 0, duration: 0.4 }, "t2");
        swap(1, 2, "t2");
        tl.set(q("[data-o3]"), { autoAlpha: 1 }, "t2+=0.3")
          .fromTo(q("[data-count]"), { innerText: 0 }, { innerText: 32, snap: { innerText: 1 }, duration: 0.8, ease: "power1.out" }, "t2+=0.3")
          .fromTo(q("[data-grade]"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.5 }, "t2+=0.5")
          .addLabel("s2")
          .to({}, { duration: 0.4 })
          // 3: yours — night turns to day, the dots resolve into the real photo
          .addLabel("t3")
          .to(q("[data-o3]"), { autoAlpha: 0, duration: 0.4 }, "t3")
          .to(q("[data-pin]"), { backgroundColor: "#e9e7e3", color: "#0a0a0b", duration: 0.9 }, "t3")
          .to(ht, { ink: 1, duration: 0.6 }, "t3")
          .to(ht, { fade: image ? 1 : 0, duration: 0.6 }, "t3+=0.4")
          .to(q("[data-photo]"), { opacity: 1, scale: 1, duration: 0.8 }, "t3+=0.35")
          .to(q("[data-rail]"), { borderColor: "rgba(10,10,11,0.15)", duration: 0.6 }, "t3");
        swap(2, 3, "t3");
        tl.addLabel("s3").to({}, { duration: 0.3 });

        return () => {
          io.disconnect();
          window.removeEventListener("pointermove", move);
        };
      });
      return () => ht.destroy();
    },
    { scope: root },
  );

  const inset = `${((1 - FIT) / 2) * 100}%`;

  return (
    <section id="story" ref={root} data-manual className="relative bg-ink">
      <div data-pin className="relative h-[100svh] overflow-hidden bg-ink text-paper">
        <div className="absolute inset-x-0 bottom-[30%] top-[34%] md:inset-0">
          <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img data-photo src={`/img/${image}`} alt="" className="absolute scale-95 object-contain opacity-0 mix-blend-multiply" style={{ inset, width: `${FIT * 100}%`, height: `${FIT * 100}%` }} />
          )}
        </div>

        {/* 01 — brands on the counter */}
        <div data-o0 className="absolute right-[max(1.25rem,1.4vw)] top-[18%] hidden w-[19rem] lg:block">
          <p data-row className="t-label mb-3 text-ash">On the counter today</p>
          {(brands.length ? brands : [["Every major brand", 0]]).map(([b, n]) => (
            <div key={b} data-row className="flex items-baseline justify-between border-t border-white/12 py-2.5 text-[0.95rem]">
              <span>{b}</span>
              {n ? <span className="tnum text-ash">{String(n).padStart(2, "0")}</span> : null}
            </div>
          ))}
        </div>

        {/* 02 — inspection call-outs */}
        <div data-o1 className="pointer-events-none absolute inset-0">
          <div data-scan className="absolute inset-x-[18%] h-px bg-gradient-to-r from-transparent via-white/80 to-transparent shadow-[0_0_24px_rgba(255,255,255,0.6)]" />
          {[
            ["top-[30%] left-[57%]", "Display", "No dead pixels"],
            ["top-[46%] left-[60%]", "Battery health", "92%"],
            ["top-[62%] left-[56%]", "Cameras", "All lenses pass"],
            ["top-[38%] right-[60%] flex-row-reverse", "Face & touch ID", "Pass"],
          ].map(([pos, k, v]) => (
            <div key={k} data-callout className={`absolute hidden items-center md:flex ${pos}`}>
              <span className="size-2 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,0.15)]" />
              <span className="h-px w-[6vw] min-w-8 bg-white/40" />
              <span className="pill pill-line h-auto gap-3 bg-ink/40 px-3.5 py-2 text-[0.82rem] backdrop-blur-md">
                <span className="text-ash">{k}</span>
                <span>{v}</span>
              </span>
            </div>
          ))}
        </div>

        {/* 03 — the number */}
        <div data-o3 className="px-page absolute inset-x-0 top-[16%]">
          <p className="text-[1.1rem] text-ash">Checks passed</p>
          <p className="t-display tnum text-[clamp(4.5rem,11vw,13rem)]">
            <span data-count>32</span>
            <span className="text-ash">/32</span>
          </p>
          <div className="mt-6 grid max-w-[46rem] grid-cols-3 gap-4">
            {GRADES.map((g, i) => (
              <div key={g.name} data-grade className="border-t border-white/15 pt-3">
                <p className={`text-[1rem] ${i === 0 ? "dot-renewed" : ""}`}>{g.name}</p>
                <p className="mt-1.5 hidden text-[0.82rem] leading-snug text-ash sm:block">{g.line}</p>
              </div>
            ))}
          </div>
        </div>

        {/* steps rail + copy */}
        <div className="px-page absolute inset-x-0 bottom-0 flex items-end gap-6 pb-8 md:gap-10 md:pb-10">
          <ol className="hidden flex-col gap-2 md:flex" aria-hidden>
            {STEPS.map((_, i) => (
              <li
                key={i}
                data-rail
                className={`pill pill-line h-9 justify-center border transition-all duration-500 ${i === step ? "w-[5.5rem] bg-current/10" : "w-12 opacity-50"}`}
              >
                <span className="t-label">{i === step ? `Step 0${i + 1}` : `0${i + 1}`}</span>
              </li>
            ))}
          </ol>
          <div className="relative min-h-[10rem] flex-1 md:min-h-[12rem]">
            {STEPS.map((st, i) => (
              <div key={i} data-step className="absolute inset-x-0 bottom-0">
                <h2 className="t-display text-[clamp(2.4rem,5.4vw,6.5rem)]">
                  <span className="line">
                    <span>{st.title}</span>
                  </span>
                </h2>
                <p data-sub className="mt-3 max-w-[30rem] text-[0.98rem] leading-relaxed opacity-60">
                  {st.sub}
                </p>
                {i === 3 && (
                  <div data-sub className="mt-5">
                    <Pill href="#phones" variant="ink">
                      See what’s in store
                    </Pill>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
