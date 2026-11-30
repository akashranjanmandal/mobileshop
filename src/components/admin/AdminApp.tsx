"use client";

/* eslint-disable @next/next/no-img-element */
import { useState, useTransition, type ReactNode } from "react";
import { changePassword, deleteEnquiry, logoutAction, saveSettings, setHandled } from "@/app/admin/actions";
import { Mark } from "@/components/site/ui";
import { inr, SETTING_LABELS, type Product, type Settings } from "@/lib/types";
import { ProductEditor } from "./ProductEditor";

export type Enquiry = { id: number; name: string; phone: string; product: string; message: string; handled: boolean; created: number };
type Tab = "products" | "enquiries" | "settings" | "account";

export function AdminApp({ email, products, settings, enquiries }: { email: string; products: Product[]; settings: Settings; enquiries: Enquiry[] }) {
  const [tab, setTab] = useState<Tab>("products");
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [q, setQ] = useState("");
  const open = enquiries.filter((e) => !e.handled).length;
  const tabs: [Tab, string, number?][] = [
    ["products", "Phones", products.length],
    ["enquiries", "Enquiries", open],
    ["settings", "Store settings"],
    ["account", "Account"],
  ];
  const shown = products.filter((p) => `${p.brand} ${p.name}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-[100svh] bg-paper lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-6 bg-ink p-5 text-paper lg:sticky lg:top-0 lg:h-[100svh]">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2.5 text-[0.95rem]">
            <Mark />
            {settings.store_name}
          </span>
          <a href="/" target="_blank" className="text-[0.8rem] text-ash hover:text-paper lg:hidden">
            View site
          </a>
        </div>
        <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map(([t, l, n]) => (
            <button
              key={t}
              onClick={() => (setTab(t), setEditing(null))}
              aria-current={tab === t}
              className="flex shrink-0 items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[0.9rem] text-ash transition-colors hover:text-paper aria-[current=true]:bg-white/10 aria-[current=true]:text-paper"
            >
              {l}
              {n ? <span className="tnum text-[0.75rem] opacity-60">{n}</span> : null}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-2 text-[0.8rem] text-ash lg:block">
          <a href="/" target="_blank" className="block hover:text-paper">
            View live site ↗
          </a>
          <p className="truncate">{email}</p>
          <form action={logoutAction}>
            <button className="hover:text-paper">Sign out</button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 p-5 md:p-10">
        {tab === "products" &&
          (editing !== null ? (
            <ProductEditor key={editing} product={editing === "new" ? null : (products.find((p) => p.id === editing) ?? null)} onDone={() => setEditing(null)} onCreated={(id) => setEditing(id)} />
          ) : (
            <>
              <Header title="Phones" sub="Everything on the shelf. Featured phones lead the spotlight and the hero.">
                <button onClick={() => setEditing("new")} className="pill pill-ink">
                  Add a phone
                </button>
              </Header>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search phones" className="mb-4 w-full max-w-xs border-b border-ink/20 bg-transparent py-2 outline-none focus:border-ink" />
              <div className="border-t border-ink/10">
                {shown.map((p) => (
                  <button key={p.id} onClick={() => setEditing(p.id)} className="grid w-full grid-cols-[3.5rem_1fr_auto] items-center gap-4 border-b border-ink/10 py-3 text-left transition-colors hover:bg-bone/60">
                    <span className="grid size-14 place-items-center overflow-hidden bg-bone">
                      {p.images[0] ? <img src={`/img/${p.images[0]}`} alt="" className="size-full object-contain p-1 mix-blend-multiply" /> : <span className="text-[0.6rem] text-stone">No photo</span>}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate">
                        {p.brand} {p.name}
                      </span>
                      <span className="mt-0.5 flex flex-wrap gap-3 text-[0.78rem] text-stone">
                        <span className={p.kind === "new" ? "dot-new" : "dot-renewed"}>{p.kind === "new" ? "New" : p.grade}</span>
                        {p.featured && <span>Featured</span>}
                        {!p.published && <span className="text-red">Hidden</span>}
                        {p.stock === 0 && <span>Out of stock</span>}
                        {!p.images.length && <span>Needs photos</span>}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="tnum block">{inr(p.price)}</span>
                      <span className="text-[0.78rem] text-stone">{[p.ram, p.storage].filter(Boolean).join(" / ")}</span>
                    </span>
                  </button>
                ))}
              </div>
              {!shown.length && <Empty>No phones yet. Add your first one and it appears on the site straight away.</Empty>}
            </>
          ))}
        {tab === "enquiries" && <Enquiries list={enquiries} />}
        {tab === "settings" && <SettingsForm settings={settings} />}
        {tab === "account" && <Account email={email} />}
      </main>
    </div>
  );
}

function Header({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="t-display text-[2.6rem]">{title}</h1>
        {sub && <p className="mt-2 text-[0.92rem] text-stone">{sub}</p>}
      </div>
      {children}
    </div>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return <p className="py-16 text-center text-stone">{children}</p>;
}

function Enquiries({ list }: { list: Enquiry[] }) {
  const [pending, start] = useTransition();
  return (
    <>
      <Header title="Enquiries" sub="Callback requests from the website. Mark them done once you've called." />
      <div className={`border-t border-ink/10 ${pending ? "opacity-60" : ""}`}>
        {list.map((e) => (
          <div key={e.id} className={`flex flex-wrap items-start gap-4 border-b border-ink/10 py-4 ${e.handled ? "opacity-50" : ""}`}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <b className="font-medium">{e.name}</b>
                <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="tnum underline-offset-4 hover:underline">
                  {e.phone}
                </a>
                <a href={`https://wa.me/${e.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-[0.85rem] text-stone hover:text-ink">
                  WhatsApp ↗
                </a>
                <span className="text-[0.8rem] text-stone">{new Date(e.created * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
              {e.product && <p className="mt-1 text-[0.9rem] text-stone">Interested in {e.product}</p>}
              {e.message && <p className="mt-2 whitespace-pre-line text-[0.95rem]">{e.message}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => start(() => setHandled(e.id, !e.handled))} className="pill pill-line h-9">
                {e.handled ? "Reopen" : "Mark done"}
              </button>
              <button onClick={() => confirm("Delete this enquiry?") && start(() => deleteEnquiry(e.id))} className="pill h-9 text-red hover:bg-red/10">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      {!list.length && <Empty>No enquiries yet. They land here the moment someone asks for a callback.</Empty>}
    </>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const long = new Set(["hero_sub", "address"]);
  return (
    <>
      <Header title="Store settings" sub="Every word and number visitors see outside the phone listings." />
      <form
        className="grid max-w-3xl gap-4 md:grid-cols-2"
        action={(f) =>
          start(async () => {
            const r = await saveSettings(Object.fromEntries(f));
            setMsg(r.error ?? "Saved. The site is updated.");
          })
        }
      >
        {(Object.keys(SETTING_LABELS) as (keyof Settings)[]).map((k) => (
          <label key={k} className={`field ${long.has(k) || k === "hero_title" ? "md:col-span-2" : ""}`}>
            <span>{SETTING_LABELS[k]}</span>
            {long.has(k) ? <textarea name={k} defaultValue={settings[k]} maxLength={600} /> : <input name={k} defaultValue={settings[k]} maxLength={600} />}
          </label>
        ))}
        <div className="flex items-center gap-4 md:col-span-2">
          <button type="submit" disabled={pending} className="pill pill-ink">
            {pending ? "Saving…" : "Save settings"}
          </button>
          <span role="status" className="text-[0.9rem] text-stone">
            {msg}
          </span>
        </div>
      </form>
    </>
  );
}

function Account({ email }: { email: string }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <Header title="Account" sub={`Signed in as ${email}`} />
      <form
        className="grid max-w-sm gap-4"
        action={(f) =>
          start(async () => {
            const r = await changePassword(String(f.get("current")), String(f.get("next")));
            setMsg(r.error ?? "Password changed. Other devices were signed out.");
          })
        }
      >
        <label className="field">
          <span>Current password</span>
          <input name="current" type="password" required autoComplete="current-password" />
        </label>
        <label className="field">
          <span>New password (10+ characters)</span>
          <input name="next" type="password" required minLength={10} autoComplete="new-password" />
        </label>
        <div className="flex items-center gap-4">
          <button type="submit" disabled={pending} className="pill pill-ink">
            Change password
          </button>
          <span role="status" className="text-[0.9rem] text-stone">
            {msg}
          </span>
        </div>
      </form>
      <form action={logoutAction} className="mt-10 lg:hidden">
        <button className="pill pill-line">Sign out</button>
      </form>
    </>
  );
}
