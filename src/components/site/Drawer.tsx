"use client";

import { useEffect, useRef, useState } from "react";
import { GRADES, inr, type Product, type Settings } from "@/lib/types";
import { lockScroll, unlockScroll } from "./motion";
import { Photo } from "./Photo";
import { tel, wa } from "./ui";

/** Product detail as a right-hand drawer (bottom sheet on phones). Native <dialog>: focus trap and Esc for free. */
export function Drawer({ p, s, onClose }: { p: Product | null; s: Settings; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState(0);

  useEffect(() => {
    const d = ref.current!;
    if (p && !d.open) {
      setImg(0);
      d.showModal();
      lockScroll();
    }
  }, [p]);

  const close = () => ref.current?.close();
  const off = p?.mrp && p.mrp > p.price ? p.mrp - p.price : 0;
  const grade = GRADES.find((g) => g.name === p?.grade);
  const specs: [string, string][] = p ? ([["RAM", p.ram], ["Storage", p.storage], ["Colour", p.color], ...p.specs] as [string, string][]).filter(([, v]) => v) : [];
  const msg = p && `Hi ${s.store_name}, is the ${p.brand} ${p.name}${p.storage ? ` (${p.storage})` : ""}${p.kind === "renewed" ? `, Certified Renewed ${p.grade},` : ""} at ${inr(p.price)} available?`;

  return (
    <dialog
      ref={ref}
      className="drawer"
      aria-label={p ? `${p.brand} ${p.name}` : "Product"}
      onClose={() => {
        unlockScroll();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && close()}
    >
      {p && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <span className={`t-label ${p.kind === "new" ? "dot-new" : "dot-renewed"}`}>{p.kind === "new" ? "Brand new · sealed box" : `Certified Renewed · ${p.grade}`}</span>
            <button onClick={close} className="pill pill-line h-10 px-4">
              Close
            </button>
          </div>

          {/* autofocus here so opening the sheet doesn't throw a focus ring onto the Close button */}
          <div tabIndex={-1} autoFocus className="flex-1 overflow-y-auto overscroll-contain outline-none" data-lenis-prevent>
            <div className="relative aspect-square bg-bone">
              <Photo key={img} p={p} i={img} eager className="absolute inset-[8%] size-[84%] animate-[fade_0.5s_ease]" />
              {p.images.length > 1 && (
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-[0.85rem]">
                  <button onClick={() => setImg((img - 1 + p.images.length) % p.images.length)} aria-label="Previous photo">
                    Prev
                  </button>
                  <span className="tnum text-stone">
                    {img + 1} / {p.images.length}
                  </span>
                  <button onClick={() => setImg((img + 1) % p.images.length)} aria-label="Next photo">
                    Next
                  </button>
                </div>
              )}
            </div>

            <div className="px-5 pb-8 pt-6">
              <p className="text-[0.9rem] text-stone">{p.brand}</p>
              <h2 className="t-title mt-1 text-[2.3rem]">{p.name}</h2>
              {p.tagline && <p className="mt-2 text-stone">{p.tagline}</p>}

              <div className="mt-6 flex items-baseline gap-3">
                <span className="tnum text-[1.6rem] tracking-tight">{inr(p.price)}</span>
                {off > 0 && (
                  <>
                    <span className="tnum text-stone line-through">{inr(p.mrp!)}</span>
                    <span className="tnum text-[0.85rem] text-red">Save {inr(off)}</span>
                  </>
                )}
              </div>
              <p className="mt-1 text-[0.8rem] text-stone">Buy in store. Final price confirmed at the counter.</p>

              {grade && (
                <p className="mt-6 border-l-2 border-red pl-3 text-[0.9rem] leading-relaxed">
                  <b className="font-medium">{grade.name}.</b> <span className="text-stone">{grade.line} Passed all 32 checks.</span>
                </p>
              )}

              {specs.length > 0 && (
                <dl className="mt-8 border-t border-ink/10">
                  {specs.map(([k, v], i) => (
                    <div key={i} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-ink/10 py-3 text-[0.9rem]">
                      <dt className="text-stone">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {p.description && <p className="mt-8 whitespace-pre-line text-[0.95rem] leading-relaxed text-stone">{p.description}</p>}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto] border-t border-ink/10">
            <a href={wa(s.whatsapp, msg!)} target="_blank" rel="noopener noreferrer" className="block-btn">
              <span className="roll">
                <span>Reserve on WhatsApp</span>
                <span aria-hidden>Reserve on WhatsApp</span>
              </span>
              <span aria-hidden>→</span>
            </a>
            <a href={tel(s.phone)} className="flex items-center px-6 text-[0.95rem] transition-colors hover:bg-bone">
              Call
            </a>
          </div>
        </div>
      )}
    </dialog>
  );
}
