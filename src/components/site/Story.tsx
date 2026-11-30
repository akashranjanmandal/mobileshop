"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "./motion";
import { Phone } from "./Phone";

const CHAPTERS = [
  { tag: "Choose", title: ["It begins with", "a *choice.*"], body: "Every brand that matters — and the clever ones you haven't heard of yet — lined up on one shelf, ready to be held." },
  { tag: "Inspect", title: ["Then comes the", "*inspection.*"], body: "Every Certified Renewed phone passes our 32-point check. Display, battery, cameras, sensors, every button — tested by hand." },
  { tag: "Grade", title: ["Graded with", "*honesty.*"], body: "Superb, Excellent or Good. You'll know exactly what you're holding before you pay a rupee." },
  { tag: "Yours", title: ["And then,", "it's *yours.*"], body: "Walk in, try it, ask us anything. Take it home with a bill, a warranty and a number you can always call." },
];

const CHECKS = ["Display ✓", "Battery 92% ✓", "Face / touch ID ✓", "Cameras ✓", "Speakers ✓", "Network ✓", "Charging ✓", "Body ✓"];
const CHIP_POS = ["-left-[8%] top-[8%]", "-right-[14%] top-[16%]", "-left-[18%] top-[34%]", "-right-[6%] top-[42%]", "-left-[10%] top-[58%]", "-right-[16%] top-[64%]", "-left-[4%] top-[82%]", "-right-[8%] top-[88%]"];

function Em({ t }: { t: string }) {
  return <>{t.split(/(\*[^*]+\*)/).map((p, i) => (p.startsWith("*") ? <em key={i}>{p.slice(1, -1)}</em> : p))}</>;
}

export function Story({ name, brands }: { name: string; brands: string[] }) {
  const root = useRef<HTMLElement>(null);
  const tiles = (brands.length ? brands : ["Apple", "Samsung", "OnePlus", "Google", "Vivo", "Oppo", "Xiaomi", "Nothing"]).slice(0, 12);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const q = gsap.utils.selector(root);
        const chapters = q("[data-ch]");
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: q("[data-pin]")[0],
            start: "top top",
            end: "+=420%",
            pin: true,
            scrub: 1,
            snap: { snapTo: "labelsDirectional", duration: { min: 0.3, max: 0.9 }, delay: 0.05, ease: "power2.inOut" },
            onUpdate: (self) => gsap.set(q("[data-progress]"), { scaleY: self.progress }),
          },
        });
        gsap.set(chapters.slice(1), { autoAlpha: 0, y: 60 });
        gsap.set(q("[data-phone]"), { rotateY: -24, rotateX: 10, rotateZ: -5 });
        gsap.set(q("[data-chip], [data-grade]"), { autoAlpha: 0, scale: 0.6, z: 260 }); // float in front of the turning phone
        gsap.set(q("[data-scr]").slice(1), { autoAlpha: 0 });

        const swap = (from: number, to: number, at: string) => {
          tl.to(chapters[from], { autoAlpha: 0, y: -60, filter: "blur(10px)", duration: 0.4 }, at)
            .fromTo(chapters[to], { autoAlpha: 0, y: 60, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.5 }, `${at}+=0.3`)
            .to(q(`[data-dot]`)[to], { backgroundColor: "#ff2d4f", scale: 1.6, duration: 0.3 }, at);
        };

        tl.addLabel("c0")
          .to({}, { duration: 0.3 })
          // 1 → inspection: turn around, scan
          .to(q("[data-phone]"), { rotateY: 180, rotateX: 6, rotateZ: 3, duration: 1 }, "s1")
          .call(() => {}, [], "s1");
        swap(0, 1, "s1");
        tl.fromTo(q("[data-scan]"), { yPercent: -10, autoAlpha: 0 }, { yPercent: 1000, autoAlpha: 1, duration: 1, ease: "none" }, "s1+=0.5")
          .to(q("[data-chip]"), { autoAlpha: 1, scale: 1, stagger: 0.08, duration: 0.3, ease: "back.out(2)" }, "s1+=0.6")
          .addLabel("c1")
          .to({}, { duration: 0.3 })
          // 2 → graded: chips leave, phone comes back round with the grade screen
          .to(q("[data-chip]"), { autoAlpha: 0, scale: 0.6, y: -30, stagger: 0.03, duration: 0.3 }, "s2")
          .set(q("[data-scr]")[0], { autoAlpha: 0 }, "s2")
          .set(q("[data-scr]")[1], { autoAlpha: 1 }, "s2")
          .to(q("[data-phone]"), { rotateY: 340, rotateX: -4, rotateZ: -6, duration: 1 }, "s2");
        swap(1, 2, "s2");
        tl.to(q("[data-grade]"), { autoAlpha: 1, scale: 1, stagger: 0.12, duration: 0.4, ease: "back.out(2)" }, "s2+=0.6")
          .addLabel("c2")
          .to({}, { duration: 0.3 })
          // 3 → yours: settle face-on, glow blooms
          .to(q("[data-grade]"), { autoAlpha: 0, scale: 0.6, stagger: 0.05, duration: 0.3 }, "s3")
          .to(q("[data-scr]")[1], { autoAlpha: 0, duration: 0.3 }, "s3+=0.3")
          .to(q("[data-scr]")[2], { autoAlpha: 1, duration: 0.3 }, "s3+=0.3")
          .to(q("[data-phone]"), { rotateY: 360, rotateX: 0, rotateZ: 0, scale: 1.08, duration: 1 }, "s3")
          .fromTo(q("[data-bloom]"), { scale: 0.4, autoAlpha: 0 }, { scale: 1.4, autoAlpha: 1, duration: 1 }, "s3");
        swap(2, 3, "s3");
        tl.addLabel("c3").to({}, { duration: 0.2 });
      });
    },
    { scope: root },
  );

  return (
    <section id="story" ref={root} className="night relative">
      <div data-pin className="relative h-[100svh] overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-50 [background:radial-gradient(1px_1px_at_20%_30%,white,transparent),radial-gradient(1px_1px_at_70%_20%,white,transparent),radial-gradient(1.5px_1.5px_at_85%_70%,white,transparent),radial-gradient(1px_1px_at_40%_80%,white,transparent),radial-gradient(1px_1px_at_10%_90%,white,transparent),radial-gradient(1.5px_1.5px_at_55%_45%,white,transparent)]" />
        <div className="wrap grid h-full grid-rows-[1.1fr_1fr] items-center gap-4 py-20 lg:grid-cols-2 lg:grid-rows-1 lg:py-0">
          {/* stage */}
          <div className="relative order-1 grid h-full place-items-center [perspective:1600px] lg:order-2">
            <div data-bloom className="absolute size-[min(70vw,34rem)] rounded-full bg-[radial-gradient(closest-side,rgba(42,75,255,.55),rgba(255,45,79,.25)_60%,transparent)] opacity-0 blur-2xl" />
            <div className="relative text-[clamp(7px,0.95vw,30px)] [transform-style:preserve-3d] max-lg:text-[clamp(6px,1.9vh,14px)]">
              <div data-phone className="[transform-style:preserve-3d]">
                <Phone
                  accent="#2a4bff"
                  screen={
                    <>
                      <div data-scr className="absolute inset-0 bg-gradient-to-b from-[#121a5c] to-[#0a0e2e] p-[1.2em] pt-[3.6em]">
                        <div className="mb-[1em] text-[0.8em] text-white/60">Today on our shelves</div>
                        <div className="grid grid-cols-3 gap-[0.7em]">
                          {tiles.map((b, i) => (
                            <div key={b} className="text-center">
                              <div className={`mx-auto grid aspect-square w-full place-items-center rounded-[1.1em] text-[1.4em] font-semibold text-white ${["bg-blue", "bg-red", "bg-white/15", "bg-[#7c5cff]"][i % 4]}`}>{b[0]}</div>
                              <div className="mt-[0.3em] truncate text-[0.62em] text-white/70">{b}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div data-scr className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#ff2d4f55,transparent_60%),#0a0e2e] text-center text-white">
                        <div className="eyebrow text-[0.65em] text-white/60">Certified Renewed</div>
                        <div className="display my-[0.2em] text-[4.4em]">Superb</div>
                        <div className="w-[70%] text-[0.75em] text-white/60">Battery health</div>
                        <div className="mt-[0.5em] h-[0.5em] w-[70%] overflow-hidden rounded-full bg-white/15">
                          <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-blue to-red" />
                        </div>
                        <div className="mt-[0.4em] text-[0.9em]">94%</div>
                      </div>
                      <div data-scr className="absolute inset-0 flex flex-col items-center justify-center bg-[linear-gradient(160deg,#2a4bff,#7c5cff_50%,#ff2d4f)] text-center text-white">
                        <div className="text-[0.8em] opacity-80">Welcome home</div>
                        <div className="display mt-[0.2em] px-[0.5em] text-[3em] leading-[0.95]">{name}</div>
                        <div className="mt-[1.2em] rounded-full bg-white/20 px-[1em] py-[0.5em] text-[0.7em] backdrop-blur">Swipe up to begin</div>
                      </div>
                      <div data-scan className="absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-transparent via-[#7ce0ff]/60 to-transparent opacity-0" />
                    </>
                  }
                />
              </div>
              {CHECKS.map((c, i) => (
                <span key={c} data-chip className={`glass-dark absolute whitespace-nowrap rounded-full px-[1em] py-[0.5em] text-[1.05em] text-white ${CHIP_POS[i]}`}>
                  {c}
                </span>
              ))}
              {[
                ["Superb", "-left-[40%] top-[20%]", "bg-blue"],
                ["Excellent", "-right-[44%] top-[44%]", "bg-[#7c5cff]"],
                ["Good", "-left-[30%] top-[70%]", "bg-red"],
              ].map(([g, pos, bg]) => (
                <span key={g} data-grade className={`absolute flex items-center gap-[0.6em] rounded-full bg-white px-[1.1em] py-[0.6em] text-[1.25em] font-medium text-ink shadow-2xl ${pos}`}>
                  <span className={`size-[0.6em] rounded-full ${bg}`} />
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* chapters */}
          <div className="relative order-2 h-full lg:order-1 lg:h-[60%]">
            {CHAPTERS.map((c, i) => (
              <article key={c.tag} data-ch className="absolute inset-0 flex flex-col justify-start lg:justify-center">
                <p className="eyebrow mb-5 flex items-center gap-3 text-white/50">
                  <span className="text-red">0{i + 1}</span>
                  <span className="h-px w-8 bg-white/25" />
                  {c.tag}
                </p>
                <h2 className="display text-[clamp(2.6rem,5.6vw,7.5rem)]">
                  <Em t={c.title[0]} />
                  <br />
                  <Em t={c.title[1]} />
                </h2>
                <p className="mt-6 max-w-[30rem] text-[1.05rem] leading-relaxed text-white/60">{c.body}</p>
              </article>
            ))}
          </div>
        </div>

        {/* progress rail */}
        <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-center gap-4 md:flex lg:right-10" aria-hidden>
          <div className="relative h-48 w-px bg-white/15">
            <div data-progress className="absolute inset-0 origin-top scale-y-0 bg-gradient-to-b from-blue to-red" />
          </div>
          <div className="flex h-48 flex-col justify-between">
            {CHAPTERS.map((c, i) => (
              <span key={c.tag} data-dot className={`size-1.5 rounded-full ${i ? "bg-white/30" : "bg-red"}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
