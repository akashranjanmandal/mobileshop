"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { GRADES, type Product, type Settings } from "@/lib/types";
import { gsap, MOTION, useGSAP } from "./motion";
import { pose, scene } from "./three/pose";
import { Pill } from "./ui";

const PhoneScene = dynamic(() => import("./three/PhoneScene"), { ssr: false });

const STEPS = [
  { tag: "Choose", title: "Every brand, one counter.", sub: "Flagships, everyday phones and the clever ones in between — side by side, ready to hold." },
  { tag: "Inspect", title: "Inspected by hand.", sub: "Every Certified Renewed phone passes a 32-point check before it reaches our shelf." },
  { tag: "Grade", title: "Graded, honestly.", sub: "Superb, Excellent or Good. You know exactly what you are buying before you pay." },
  { tag: "Yours", title: "Then it’s yours.", sub: "" },
];
const CHECKS = ["Display", "Battery health", "Cameras", "Speakers & mics", "Face & touch ID", "Ports & buttons"];

/**
 * Opening + story as one sticky scene. A real 3D phone turns through five beats while the sky
 * moves from night to dawn to daylight. Sticky (not pinned) and GPU-rendered, so scrolling stays smooth.
 */
export function Showcase({ s, products }: { s: Settings; products: Product[] }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(true);
  const [step, setStep] = useState(-1);
  const brands = Object.entries(products.reduce<Record<string, number>>((m, p) => ((m[p.brand] = (m[p.brand] ?? 0) + 1), m), {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // only render 3D while the scene is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // the opening plays as the preloader lifts
        const intro = gsap.timeline({ paused: true });
        intro.from(q("[data-hero] .line > span"), { yPercent: 105, duration: 1.4, stagger: 0.08, ease: "expo.out" }).from(q("[data-hero-in]"), { opacity: 0, y: 14, duration: 1.2, stagger: 0.08, ease: "expo.out" }, 0.4);
        const play = () => intro.play();
        if (document.documentElement.dataset.loaded) play();
        else addEventListener("preloader:done", play, { once: true });
        return () => removeEventListener("preloader:done", play);
      });

      const caps = q("[data-cap]");
      gsap.set([...caps, ...q("[data-panel]")], { autoAlpha: 0 });
      const show = (el: Element, at: number) => tl.fromTo(el, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, at);
      const hide = (el: Element, at: number) => tl.to(el, { autoAlpha: 0, y: -24, duration: 0.4, ease: "power2.in" }, at);

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (st) => {
            const n = st.progress < 0.1 ? -1 : Math.min(3, Math.floor((st.progress - 0.1) / 0.225));
            setStep(n);
            scene.kick();
            root.current!.dataset.theme = n === 3 ? "light" : "dark";
          },
        },
      });
      tl.set({}, {}, 0);
      // 1 · Choose — phone turns to show its back, the sky begins to lighten
      tl.to(q("[data-hero]"), { autoAlpha: 0, y: -40, duration: 0.5 }, 0.6)
        .to(pose, { x: 1.5, my: 0.55, ry: Math.PI - 0.5, rx: 0.14, rz: -0.08, duration: 1 }, 0.6)
        .to(q("[data-sky=dawn]"), { opacity: 0.45, duration: 1 }, 0.6)
        .to(q("[data-stars]"), { opacity: 0.4, duration: 1 }, 0.6);
      show(caps[0], 1.1);
      show(q("[data-panel=brands]")[0], 1.2);
      // 2 · Inspect — phone tips toward you, a band of light scans it
      hide(caps[0], 2.4);
      hide(q("[data-panel=brands]")[0], 2.4);
      tl.to(pose, { x: 0, ry: Math.PI + 0.22, rx: -0.32, rz: 0.04, s: 0.96, duration: 1 }, 2.4)
        .to(q("[data-sky=dawn]"), { opacity: 1, duration: 1 }, 2.4)
        .to(q("[data-stars]"), { opacity: 0, duration: 1 }, 2.4)
        .to(pose, { scanOn: 1, duration: 0.2 }, 2.9)
        .fromTo(pose, { scan: 0 }, { scan: 1, duration: 1.4, ease: "none" }, 2.9)
        .to(pose, { scanOn: 0, duration: 0.2 }, 4.3);
      show(caps[1], 2.9);
      show(q("[data-panel=checks]")[0], 3);
      tl.fromTo(q("[data-check]"), { opacity: 0.25 }, { opacity: 1, stagger: 0.2, duration: 0.2 }, 3);
      // 3 · Grade — phone comes back round, the screen shows its report
      hide(caps[1], 4.4);
      hide(q("[data-panel=checks]")[0], 4.4);
      tl.to(pose, { x: 1.35, ry: Math.PI * 2 - 0.38, rx: 0.04, rz: 0.05, s: 1, duration: 1 }, 4.4).to(pose, { screen: 1, duration: 0.05 }, 4.45);
      show(caps[2], 4.9);
      show(q("[data-panel=grades]")[0], 5);
      // 4 · Yours — daylight, the phone settles face-on and greets its owner
      hide(caps[2], 6.3);
      hide(q("[data-panel=grades]")[0], 6.3);
      tl.to(q("[data-sky=day]"), { opacity: 1, duration: 1 }, 6.3)
        .to(root.current, { color: "#0a0a0b", duration: 1 }, 6.3)
        .to(pose, { x: 0, ry: Math.PI * 2, rx: 0, rz: 0, s: 1.08, duration: 1 }, 6.3)
        .to(pose, { screen: 2, duration: 0.12 }, 6.75);
      show(caps[3], 6.9);
      tl.set({}, {}, 8.2);
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} data-theme="dark" className="relative h-[480svh] text-paper md:h-[620svh]">
      <span id="story" className="absolute top-[100svh]" aria-hidden />
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* sky: three static layers, only their opacity changes */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#04061a_0%,#0c1342_45%,#232a6b_75%,#4a3a78_100%)]" />
        <div data-sky="dawn" className="absolute inset-0 opacity-0 bg-[linear-gradient(180deg,#121a4d_0%,#3d4fae_38%,#b490cf_72%,#ffc4bd_100%)]" />
        <div data-sky="day" className="absolute inset-0 opacity-0 bg-[linear-gradient(180deg,#dfe6ff_0%,#eef0fa_45%,#f8efeb_100%)]" />
        <div data-stars className="absolute inset-0 opacity-70 [background:radial-gradient(1px_1px_at_12%_18%,#fff,transparent),radial-gradient(1px_1px_at_28%_8%,#fff,transparent),radial-gradient(1.5px_1.5px_at_44%_22%,#fff,transparent),radial-gradient(1px_1px_at_63%_12%,#fff,transparent),radial-gradient(1px_1px_at_78%_26%,#fff,transparent),radial-gradient(1.5px_1.5px_at_90%_9%,#fff,transparent),radial-gradient(1px_1px_at_8%_40%,#fff,transparent),radial-gradient(1px_1px_at_70%_38%,#fff,transparent)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_80%_70%_at_50%_100%,rgba(255,255,255,0.28),transparent_70%)]" />

        <PhoneScene store={s.store_name} active={active} />

        {/* opening */}
        <div data-hero className="px-page absolute inset-0 flex flex-col justify-between pb-6 pt-[13svh] md:justify-center md:pt-0">
          <div className="max-w-[34rem]">
            <h1 className="t-display text-[clamp(2.7rem,5.4vw,6.6rem)]">
              {s.hero_title.split(/(?<=\.)\s+/).map((l, i) => (
                <span key={i} className="line">
                  <span>{l}</span>
                </span>
              ))}
            </h1>
            <p data-hero-in className="mt-6 max-w-[26rem] text-[1rem] leading-relaxed text-white/65">
              {s.hero_sub}
            </p>
            <div data-hero-in className="mt-8 flex gap-2">
              <Pill href="#shelf">Explore phones</Pill>
              <Pill href="#visit" variant="line">
                Visit the store
              </Pill>
            </div>
          </div>
          <div data-hero-in className="hidden items-end justify-between md:absolute md:flex md:inset-x-[max(1.25rem,1.4vw)] md:bottom-6">
            <p className="t-label text-white/55">
              <span className="dot-new">New</span>
              <span className="mx-3 opacity-40">/</span>
              <span className="dot-renewed">Certified Renewed</span>
            </p>
            <p className="t-label hidden text-white/55 md:block">Scroll to begin</p>
          </div>
        </div>

        {/* panels beside the phone */}
        <div data-panel="brands" className="px-page absolute left-0 top-[16%] hidden w-[min(22rem,40vw)] md:block">
          <p className="t-label mb-3 opacity-55">On the counter today</p>
          {(brands.length ? brands : [["Every major brand", 0] as [string, number]]).map(([b, n]) => (
            <div key={b} className="flex justify-between border-t border-current/15 py-2.5">
              <span>{b}</span>
              {n ? <span className="tnum opacity-55">{String(n).padStart(2, "0")}</span> : null}
            </div>
          ))}
        </div>
        <div data-panel="checks" className="px-page absolute right-0 top-[16%] hidden w-[min(20rem,32vw)] md:block">
          <p className="t-label mb-3 opacity-55">32-point check</p>
          {CHECKS.map((c) => (
            <div key={c} data-check className="flex items-center justify-between border-t border-current/15 py-2.5">
              <span>{c}</span>
              <span className="t-label opacity-70">Pass</span>
            </div>
          ))}
        </div>
        <div data-panel="grades" className="px-page absolute left-0 top-[16%] hidden w-[min(24rem,40vw)] md:block">
          <p className="t-label mb-3 opacity-55">Three honest grades</p>
          {GRADES.map((g) => (
            <div key={g.name} className="border-t border-current/15 py-3">
              <p className="text-[1.15rem]">{g.name}</p>
              <p className="mt-1 text-[0.85rem] leading-snug opacity-60">{g.line}</p>
            </div>
          ))}
        </div>

        {/* captions + step rail */}
        <div className="px-page absolute inset-x-0 bottom-0 flex items-end gap-6 pb-8 md:gap-10 md:pb-10">
          <ol className={`hidden flex-col gap-2 transition-opacity duration-500 md:flex ${step < 0 ? "opacity-0" : ""}`} aria-hidden>
            {STEPS.map((st, i) => (
              <li key={st.tag} className={`pill pill-line h-8 justify-center transition-all duration-500 ${i === step ? "w-24" : "w-11 opacity-45"}`}>
                <span className="t-label">{i === step ? `0${i + 1} ${st.tag}` : `0${i + 1}`}</span>
              </li>
            ))}
          </ol>
          <div className="relative min-h-[9rem] flex-1">
            {STEPS.map((st, i) => (
              <div key={st.tag} data-cap className="absolute inset-x-0 bottom-0">
                <h2 className="t-display text-[clamp(2.3rem,5vw,6rem)]">{st.title}</h2>
                <p className="mt-3 max-w-[30rem] text-[0.98rem] leading-relaxed opacity-65">{i === 3 ? `Walk in, try it, take it home with a bill and a ${s.warranty} store warranty.` : st.sub}</p>
                {i === 3 && (
                  <div className="mt-5 flex gap-2">
                    <Pill href="#shelf" variant="ink">
                      See what’s in store
                    </Pill>
                    <Pill href="#visit" variant="line">
                      Find us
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
