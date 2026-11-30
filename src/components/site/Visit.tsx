"use client";

import { useActionState } from "react";
import { sendEnquiry } from "@/app/actions";
import type { Product, Settings } from "@/lib/types";
import { Lines, Pill, tel, wa } from "./ui";

export function Visit({ s, products }: { s: Settings; products: Product[] }) {
  const [state, action, pending] = useActionState(sendEnquiry, null);

  return (
    <section id="visit" data-theme="light" className="bg-bone py-24 md:py-36">
      <div className="px-page">
        <h2 className="t-mega text-[clamp(4rem,17vw,26rem)] text-red">
          <Lines lines={["Visit."]} />
        </h2>

        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-2 lg:gap-24">
          <div>
            <dl className="border-t border-ink/15">
              {[
                ["Address", s.address],
                ["Hours", s.hours],
                ["Phone", [s.phone, s.phone2].filter(Boolean).join("  ·  ")],
                ["Email", s.email],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-b border-ink/15 py-4 text-[1rem] sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-4" data-fade>
                  <dt className="text-stone">{k}</dt>
                  <dd className="[overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-2" data-fade>
              <Pill href={s.map_url} external variant="red">
                Get directions
              </Pill>
              <Pill href={wa(s.whatsapp)} external variant="line">
                WhatsApp
              </Pill>
              <Pill href={tel(s.phone)} variant="line">
                Call
              </Pill>
            </div>
          </div>

          <div data-fade>
            {state?.ok ? (
              <div role="status" className="border-t border-ink/15 pt-8">
                <p className="t-title text-[2.4rem]">Thank you.</p>
                <p className="mt-3 max-w-sm text-stone">We’ll call you back during store hours.</p>
              </div>
            ) : (
              <form action={action}>
                <p className="t-title text-[1.8rem]">Request a callback</p>
                <div className="mt-4 grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-x-8">
                  <label className="uf min-w-0">
                    <span>Name</span>
                    <input name="name" required minLength={2} maxLength={80} autoComplete="name" />
                  </label>
                  <label className="uf min-w-0">
                    <span>Phone</span>
                    <input name="phone" type="tel" inputMode="tel" required pattern="\+?[\d\s\-]{7,18}" maxLength={20} autoComplete="tel" />
                  </label>
                  <label className="uf sm:col-span-2">
                    <span>Interested in</span>
                    <select name="product" defaultValue="">
                      <option value="">Just browsing</option>
                      {products.map((p) => (
                        <option key={p.id} value={`${p.brand} ${p.name} ${p.storage}`.trim()}>
                          {p.brand} {p.name} {p.storage}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="uf sm:col-span-2">
                    <span>Message (optional)</span>
                    <textarea name="message" maxLength={1000} />
                  </label>
                </div>
                {/* honeypot: hidden from people, filled by bots */}
                <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="sr-only" />
                {state?.error && (
                  <p role="alert" className="mt-4 text-[0.9rem] text-red">
                    {state.error}
                  </p>
                )}
                <button type="submit" disabled={pending} className="block-btn mt-8">
                  <span className="roll">
                    <span>{pending ? "Sending…" : "Send"}</span>
                    <span aria-hidden>{pending ? "Sending…" : "Send"}</span>
                  </span>
                  <span aria-hidden>→</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
