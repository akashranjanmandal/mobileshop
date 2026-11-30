"use client";

import { GRADES } from "@/lib/types";
import { Lines } from "./ui";

const CHECKS = [
  ["Display", "Dead pixels, touch response across the whole panel, brightness and colour."],
  ["Battery", "Health percentage, charge cycles and heat under load."],
  ["Cameras", "Every lens, focus, stabilisation and flash."],
  ["Audio", "Speakers, earpiece and every microphone."],
  ["Sensors", "Face and fingerprint unlock, proximity, gyroscope, NFC."],
  ["Body & ports", "Buttons, frame, SIM tray and charging port."],
];

/** What "Certified Renewed" means, in plain words. */
export function Renewed({ warranty }: { warranty: string }) {
  return (
    <section id="renewed" data-theme="red" className="bg-red py-24 text-white md:py-36">
      <div className="px-page grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="t-label flex items-center gap-2 text-white/80" data-fade>
            <span className="size-[0.42rem] rounded-full bg-white" />
            Certified Renewed
          </p>
          <h2 className="t-display mt-6 text-[clamp(2.8rem,5.6vw,6.8rem)]">
            <Lines lines={["Renewed.", "Not just used."]} />
          </h2>
          <p className="mt-6 max-w-[28rem] leading-relaxed text-white/75" data-fade>
            Every pre-owned phone we sell is wiped, tested against 32 points, graded honestly and backed by a {warranty} store warranty. If it doesn’t pass, it doesn’t reach the shelf.
          </p>
        </div>

        <div>
          <ul className="border-t border-white/25">
            {CHECKS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-white/25 py-6 md:grid-cols-[3rem_14rem_1fr] md:py-7" data-fade>
                <span className="t-label tnum pt-2 text-white/75">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-title text-[1.7rem]">{t}</h3>
                <p className="col-start-2 mt-2 text-[0.92rem] leading-relaxed text-white/75 md:col-start-3 md:mt-1.5">{d}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 grid gap-6 sm:grid-cols-3">
            {GRADES.map((g, i) => (
              <div key={g.name} className="border-t border-white/40 pt-4" data-fade>
                <p className="t-label tnum text-white/75">Grade {i + 1}</p>
                <p className="t-title mt-3 text-[1.9rem]">{g.name}</p>
                <p className="mt-2 text-[0.88rem] leading-relaxed text-white/75">{g.line}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
