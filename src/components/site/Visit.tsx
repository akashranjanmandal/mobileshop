"use client";

import { useActionState } from "react";
import { sendEnquiry } from "@/app/actions";
import type { Product, Settings } from "@/lib/types";
import { Btn, Split } from "./ui";

export function Visit({ s, products }: { s: Settings; products: Product[] }) {
  const [state, action, pending] = useActionState(sendEnquiry, null);

  return (
    <section id="visit" className="night relative overflow-hidden py-24 md:py-36">
      <div className="wrap relative grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <p data-reveal className="eyebrow mb-6 text-white/50">
            Visit us
          </p>
          <h2 data-split className="display text-[clamp(3.2rem,8vw,9.5rem)]">
            <Split text="Come say *hello.*" />
          </h2>
          <p data-reveal className="mt-6 max-w-md text-white/60">
            Online, we only show. In store, you try, compare, and leave with the right one — and a cup of chai if you stay long enough.
          </p>
          <dl data-reveal className="mt-12 grid gap-px overflow-hidden rounded-[1.6rem] bg-white/10 sm:grid-cols-2">
            {[
              ["Address", s.address],
              ["Hours", s.hours],
              ["Call", s.phone],
              ["Email", s.email],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink p-6">
                <dt className="eyebrow text-white/40">{k}</dt>
                <dd className="mt-2 text-[1.05rem]">{v}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <Btn href={s.map_url} external variant="light">
              Get directions
            </Btn>
            <Btn href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} external variant="ghost" className="!bg-white/5 !text-white !border-white/15 [&_.dot]:!bg-white [&_.dot]:!text-ink">
              Chat on WhatsApp
            </Btn>
          </div>
        </div>

        <div data-reveal className="glass-dark relative rounded-[2rem] p-6 md:p-10">
          {state?.ok ? (
            <div className="flex h-full min-h-[24rem] flex-col items-center justify-center text-center" role="status">
              <div className="grid size-20 animate-[rise_0.8s_var(--ease-dream)] place-items-center rounded-full bg-gradient-to-br from-blue to-red">
                <svg viewBox="0 0 16 16" className="w-8 text-white" fill="none" aria-hidden>
                  <path d="m3 8.5 3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="display mt-8 text-[2.6rem]">Message received.</h3>
              <p className="mt-3 max-w-xs text-white/60">We&apos;ll call you back within store hours. See you soon.</p>
            </div>
          ) : (
            <form action={action} className="grid gap-3 text-ink">
              <h3 className="display mb-4 text-[2.4rem] text-white">Ask us anything</h3>
              <div className="field">
                <input id="f-name" name="name" required minLength={2} maxLength={80} placeholder=" " autoComplete="name" />
                <label htmlFor="f-name">Your name</label>
              </div>
              <div className="field">
                <input id="f-phone" name="phone" required type="tel" inputMode="tel" pattern="\+?[\d\s\-]{7,18}" maxLength={20} placeholder=" " autoComplete="tel" />
                <label htmlFor="f-phone">Phone number</label>
              </div>
              <div className="field">
                <select id="f-product" name="product" defaultValue="">
                  <option value="">Just browsing</option>
                  {products.map((p) => (
                    <option key={p.id} value={`${p.brand} ${p.name} ${p.storage}`.trim()}>
                      {p.brand} {p.name} {p.storage}
                    </option>
                  ))}
                </select>
                <label htmlFor="f-product">Interested in</label>
              </div>
              <div className="field">
                <textarea id="f-msg" name="message" maxLength={1000} placeholder=" " />
                <label htmlFor="f-msg">Message (optional)</label>
              </div>
              {/* honeypot — hidden from people, irresistible to bots */}
              <input name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px]" aria-hidden />
              {state?.error && (
                <p className="text-[0.9rem] text-red-soft" role="alert">
                  {state.error}
                </p>
              )}
              <div className="mt-3">
                <Btn type="submit" variant="light" disabled={pending}>
                  {pending ? "Sending…" : "Request a callback"}
                </Btn>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
