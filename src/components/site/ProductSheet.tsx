"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { GRADES, inr, type Product, type Settings } from "@/lib/types";
import { lenisRef, scrollToHash } from "./motion";
import { ProductVisual } from "./ProductVisual";
import { Btn } from "./ui";

/** Product detail in a native <dialog>: focus trap, Esc to close and backdrop come free. */
export function ProductSheet({ p, s, onClose }: { p: Product | null; s: Settings; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState(0);

  useEffect(() => {
    const d = ref.current!;
    if (p) {
      setImg(0);
      if (!d.open) d.showModal();
      lenisRef.current?.stop();
    } else if (d.open) d.close();
  }, [p]);

  if (!p)
    return <dialog ref={ref} className="sheet" onClose={onClose} />;

  const off = p.mrp && p.mrp > p.price ? p.mrp - p.price : 0;
  const grade = GRADES.find((g) => g.name === p.grade);
  const msg = `Hi ${s.store_name}! I'm interested in the ${p.brand} ${p.name}${p.storage ? ` (${p.storage})` : ""}${p.kind === "renewed" ? ` — Certified Renewed, ${p.grade}` : ""} listed at ${inr(p.price)}. Is it available?`;
  const specs: [string, string][] = [
    ...(p.ram ? [["RAM", p.ram] as [string, string]] : []),
    ...(p.storage ? [["Storage", p.storage] as [string, string]] : []),
    ...(p.color ? [["Colour", p.color] as [string, string]] : []),
    ...p.specs,
  ];

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={() => {
        lenisRef.current?.start();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <div className="grid max-h-[inherit] overflow-y-auto lg:grid-cols-[1.05fr_1fr]" data-lenis-prevent>
        {/* gallery */}
        <div className="relative bg-gradient-to-b from-mist to-[#fdeff3] p-5 lg:sticky lg:top-0 lg:h-[min(92dvh,60rem)] lg:p-8">
          <div className="relative h-[46vh] lg:h-[calc(100%-6rem)]">
            {p.images.length ? (
              <Image key={p.images[img]} src={`/img/${p.images[img]}`} alt={`${p.name} photo ${img + 1}`} fill sizes="(min-width:1024px) 40vw, 90vw" className="animate-[rise_0.6s_var(--ease-dream)] object-contain" priority />
            ) : (
              <ProductVisual p={p} sizes="40vw" />
            )}
          </div>
          {p.images.length > 1 && (
            <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto">
              {p.images.map((id, i) => (
                <button
                  key={id}
                  onClick={() => setImg(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={img === i}
                  className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-white/70 ring-2 ring-transparent transition aria-pressed:ring-blue"
                >
                  <Image src={`/img/${id}`} alt="" fill sizes="64px" className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div className="relative p-6 md:p-10">
          <button
            onClick={() => ref.current?.close()}
            className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-ink/5 transition hover:rotate-90 hover:bg-ink hover:text-white"
            aria-label="Close"
          >
            <svg viewBox="0 0 16 16" className="w-4" aria-hidden>
              <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
          <span className={p.kind === "new" ? "badge-new" : "badge-renewed"}>{p.kind === "new" ? "Brand New · Sealed box" : `Certified Renewed · ${p.grade}`}</span>
          <div className="mt-6 text-[0.85rem] text-ink/50">{p.brand}</div>
          <h2 id="sheet-title" className="display mt-1 text-[clamp(2.6rem,4vw,4.4rem)]">
            {p.name}
          </h2>
          {p.tagline && <p className="mt-3 text-[1.1rem] text-ink/70">{p.tagline}</p>}

          <div className="mt-8 flex flex-wrap items-end gap-x-4 gap-y-1">
            <span className="text-[2.2rem] font-semibold tracking-tight">{inr(p.price)}</span>
            {off > 0 && (
              <>
                <span className="pb-1.5 text-ink/40 line-through">{inr(p.mrp!)}</span>
                <span className="mb-2 rounded-full bg-red/10 px-3 py-1 text-[0.8rem] font-medium text-red">You save {inr(off)}</span>
              </>
            )}
          </div>
          <p className="mt-2 text-[0.82rem] text-ink/50">Available to buy in store only · final price confirmed at the counter</p>

          {grade && (
            <div className="mt-6 rounded-2xl border border-red/15 bg-red/[0.04] p-4 text-[0.9rem]">
              <b className="font-medium">{grade.name} condition.</b> <span className="text-ink/65">{grade.line} Passed all 32 checks.</span>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Btn href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`} external>
              Reserve on WhatsApp
            </Btn>
            <Btn href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} variant="ghost">
              Call the store
            </Btn>
          </div>

          {p.description && <p className="mt-10 whitespace-pre-line leading-relaxed text-ink/70">{p.description}</p>}

          {specs.length > 0 && (
            <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
              {specs.map(([k, v]) => (
                <div key={k + v} className="grid grid-cols-[8rem_1fr] gap-4 py-3.5 text-[0.92rem]">
                  <dt className="text-ink/50">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}

          <button
            onClick={() => {
              ref.current?.close();
              setTimeout(() => scrollToHash("#visit"), 50);
            }}
            className="mt-8 text-[0.9rem] text-blue underline-offset-4 hover:underline"
          >
            How to find us →
          </button>
        </div>
      </div>
    </dialog>
  );
}
