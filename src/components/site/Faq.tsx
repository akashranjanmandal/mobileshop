import type { Settings } from "@/lib/types";

/** Dialed-style accordion on native <details>: keyboard and screen-reader support built in. */
export function Faq({ s }: { s: Settings }) {
  const qa: [string, string][] = [
    ["Can I buy online?", `Not yet, and on purpose. We'd rather you hold the phone first. Tap "Reserve on WhatsApp" on any phone and we'll keep it aside for you at ${s.store_name}.`],
    ["What does Certified Renewed mean?", "A pre-owned phone that has been data-wiped, tested against our 32-point check and graded for condition. Phones that fail any check never reach the shelf."],
    ["What do the grades mean?", "Superb looks untouched. Excellent has faint marks you'd have to look for. Good shows honest wear on the body, with a flawless screen and internals."],
    ["Is there a warranty?", `Every Certified Renewed phone comes with a ${s.warranty} store warranty. New phones carry the full manufacturer warranty.`],
    ["Are the prices on the site final?", "They're updated by the store directly. Offers can change day to day, so the final price is confirmed at the counter."],
  ];
  return (
    <section data-theme="light" className="px-page bg-paper pb-24 md:pb-36">
      <p className="t-label border-t border-ink/10 pt-10 text-stone">Questions</p>
      <div className="mt-6 border-t border-ink/10">
        {qa.map(([q, a]) => (
          <details key={q} className="group border-b border-ink/10" data-fade>
            <summary className="flex items-center justify-between gap-6 py-5">
              <span className="t-title text-[clamp(1.5rem,2.6vw,2.6rem)]">{q}</span>
              <span className="grid size-12 shrink-0 place-items-center border border-ink/15 transition-colors group-hover:border-ink md:size-14">
                <svg viewBox="0 0 20 20" className="plus w-5" aria-hidden>
                  <path d="M10 2v16M2 10h16" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </span>
            </summary>
            <p className="answer max-w-[40rem] pb-8 text-[1rem] leading-relaxed text-stone">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
