"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { GRADES, type Product, type Settings } from "@/lib/types";
import { gsap, MOTION, useGSAP } from "./motion";
import { pose, scene } from "./three/pose";
import { Chevrons } from "./Chevrons";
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
  if (!brands.length) brands.push(["Every major brand", 0]);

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
          scrub: true,
          onUpdate: (st) => {
            const n = st.progress < 0.1 ? -1 : Math.min(3, Math.floor((st.progress - 0.1) / 0.225));
            setStep(n);
            scene.kick();
            root.current!.dataset.theme = n === 3 ? "light" : "red";
          },
        },
      });
      tl.set({}, {}, 0);
      // 1 · Choose — phone turns to show its back, the sky begins to lighten
      tl.to(q("[data-hero]"), { autoAlpha: 0, y: -40, duration: 0.5 }, 0.6)
        .to(pose, { x: 1.5, my: 0.02, ry: Math.PI - 0.5, rx: 0.14, rz: -0.08, duration: 1 }, 0.6)
        .to(q("[data-sky=mist]"), { opacity: 0.55, duration: 1 }, 0.6);
      show(caps[0], 1.1);
      show(q("[data-panel=brands]")[0], 1.2);
      // 2 · Inspect — phone tips toward you, a band of light scans it
      hide(caps[0], 2.4);
      hide(q("[data-panel=brands]")[0], 2.4);
      tl.to(pose, { x: 0, ry: Math.PI + 0.22, rx: -0.32, rz: 0.04, s: 0.96, duration: 1 }, 2.4)
        .to(q("[data-sky=mist]"), { opacity: 1, duration: 1 }, 2.4)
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
        .to(root.current, { color: "#111111", duration: 1 }, 6.3)
        .to(pose, { x: 0, ry: Math.PI * 2, rx: 0, rz: 0, s: 1.08, duration: 1 }, 6.3)
        .to(pose, { screen: 2, duration: 0.12 }, 6.75);
      show(caps[3], 6.9);
      tl.fromTo(q("[data-chev]"), { yPercent: 6, rotate: 0 }, { yPercent: -8, rotate: 4, ease: "none", duration: 8.2 }, 0);
      tl.set({}, {}, 8.2);
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} data-theme="red" className="relative h-[420svh] bg-red text-white md:h-[520svh]">
      <span id="story" className="absolute top-[100svh]" aria-hidden />
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        {/* the red panel of the TMS card: red light, the card's chevrons, a soft glow that deepens through the story */}
        <div className="absolute inset-0 bg-[radial-gradient(45%_55%_at_70%_45%,#f0373d_0%,transparent_70%),linear-gradient(160deg,#e8242b_0%,#d81920_55%,#b5121b_100%)]" />
        <div data-chev className="pointer-events-none absolute right-[-6%] top-1/2 h-[118%] -translate-y-1/2 max-md:left-1/2 max-md:right-auto max-md:h-[80%] max-md:-translate-x-1/2 max-md:opacity-60 md:right-[6%]">
          <Chevrons className="h-full w-auto" />
        </div>
        <div data-sky="mist" className="absolute inset-0 opacity-0 bg-[radial-gradient(50%_45%_at_68%_55%,rgba(255,255,255,0.16),transparent_72%),radial-gradient(45%_40%_at_12%_90%,rgba(90,0,6,0.35),transparent_70%)]" />
        <div data-sky="day" className="absolute inset-0 bg-paper opacity-0" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(90,0,6,0.25),transparent)]" />

        <PhoneScene store={s.store_name} active={active} />

        {/* opening */}
        <div data-hero className="px-page absolute inset-0 flex flex-col justify-between pb-6 pt-[13svh] md:justify-center md:pb-14 md:pt-[4.75rem] short:justify-center short:pb-14 short:pt-[4.75rem]">
          <div className="max-w-[34rem]">
            <h1 className="t-display text-[clamp(2.7rem,5.4vw,6.6rem)] [@media(max-height:520px)]:text-[2.1rem]">
              {s.hero_title.split(/(?<=\.)\s+/).map((l, i) => (
                <span key={i} className="line">
                  <span>{l}</span>
                </span>
              ))}
            </h1>
            <p data-hero-in className="mt-6 max-w-[26rem] text-[1rem] leading-relaxed text-white [@media(max-height:520px)]:hidden">
              {s.hero_sub}
            </p>
            <div data-hero-in className="mt-8 flex gap-2">
              <Pill href="#shelf" variant="solid">
                Explore phones
              </Pill>
              <Pill href="#visit" variant="line">
                Visit the store
              </Pill>
            </div>
          </div>
          <div data-hero-in className="hidden items-end justify-between md:absolute md:flex md:inset-x-[max(1.25rem,1.4vw)] md:bottom-6">
            <p className="t-label text-white">
              <span>New</span>
              <span className="mx-3 opacity-40">/</span>
              <span>Certified Renewed</span>
            </p>
            <p className="t-label hidden text-white md:block">Scroll to begin</p>
          </div>
        </div>

        {/* panels beside the phone: compact chips on phones, full lists on desktop */}
        <div data-panel="brands" className="px-page absolute inset-x-0 top-[max(11%,5.25rem)] short:right-auto short:w-[42%] tall:right-auto tall:top-[16%] tall:w-[min(22rem,40vw)]">
          <p className="t-label mb-3">On the counter today</p>
          <div className="flex flex-wrap gap-1.5 tall:hidden">
            {brands.map(([b, n]) => (
              <span key={b} className="pill pill-line h-8 gap-2 bg-white/10 px-3 text-[0.82rem]">
                {b} <span className="tnum">{n}</span>
              </span>
            ))}
          </div>
          <div className="hidden tall:block">
            {brands.map(([b, n]) => (
              <div key={b} className="flex justify-between border-t border-current/25 py-2.5">
                <span>{b}</span>
                <span className="tnum">{String(n).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </div>
        <div data-panel="checks" className="px-page absolute inset-x-0 top-[max(11%,5.25rem)] short:left-auto short:w-[38%] tall:left-auto tall:top-[16%] tall:w-[min(20rem,32vw)]">
          <p className="t-label mb-3">32-point check</p>
          <div className="grid grid-cols-2 gap-x-6 tall:block">
            {CHECKS.map((c) => (
              <div key={c} data-check className="flex items-center justify-between border-t border-current/25 py-1.5 text-[0.85rem] tall:py-2.5 tall:text-[1rem]">
                <span>{c}</span>
                <span className="t-label">✓ Pass</span>
              </div>
            ))}
          </div>
        </div>
        <div data-panel="grades" className="px-page absolute inset-x-0 top-[max(11%,5.25rem)] short:right-auto short:w-[42%] tall:right-auto tall:top-[16%] tall:w-[min(24rem,40vw)]">
          <p className="t-label mb-3">Three honest grades</p>
          <div className="grid grid-cols-3 gap-3 tall:block">
            {GRADES.map((g) => (
              <div key={g.name} className="border-t border-current/25 py-2 tall:py-3">
                <p className="text-[0.95rem] tall:text-[1.15rem]">{g.name}</p>
                <p className="mt-1 hidden text-[0.85rem] leading-snug opacity-90 tall:block">{g.line}</p>
              </div>
            ))}
          </div>
        </div>

        {/* captions + step rail */}
        <div className="px-page absolute inset-x-0 bottom-[calc(100lvh-100svh)] flex items-end gap-6 pb-6 md:gap-10 md:pb-10">
          <ol className={`hidden flex-col gap-2 transition-opacity duration-500 md:flex ${step < 0 ? "opacity-0" : ""}`} aria-hidden>
            {STEPS.map((st, i) => (
              <li key={st.tag} className={`pill pill-line h-8 justify-center transition-all duration-500 ${i === step ? "w-24" : "w-11 opacity-70"}`}>
                <span className="t-label">{i === step ? `0${i + 1} ${st.tag}` : `0${i + 1}`}</span>
              </li>
            ))}
          </ol>
          <div className="relative min-h-[9rem] flex-1">
            {STEPS.map((st, i) => (
              <div key={st.tag} data-cap className="absolute inset-x-0 bottom-0">
                <h2 className="t-display text-[clamp(2.3rem,5vw,6rem)]">{st.title}</h2>
                <p className="mt-3 max-w-[30rem] text-[0.98rem] leading-relaxed opacity-90 [@media(max-height:520px)]:hidden">{i === 3 ? `Walk in, try it, take it home with a bill and a ${s.warranty} store warranty.` : st.sub}</p>
                {i === 3 && (
                  <div className="mt-5 flex gap-2">
                    <Pill href="#shelf" variant="red">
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
