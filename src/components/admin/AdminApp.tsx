"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { changePassword, deleteEnquiry, logoutAction, saveSettings, setHandled } from "@/app/admin/actions";
import { Btn, Logo } from "@/components/site/ui";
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
    <div className="min-h-[100svh] bg-paper lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="night flex flex-col gap-6 p-5 lg:sticky lg:top-0 lg:h-[100svh] lg:p-7">
        <div className="flex items-center justify-between">
          <Logo name={settings.store_name} light />
          <a href="/" target="_blank" className="text-[0.8rem] text-white/50 hover:text-white lg:hidden">
            View site ↗
          </a>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map(([t, l, n]) => (
            <button
              key={t}
              onClick={() => (setTab(t), setEditing(null))}
              aria-current={tab === t}
              className="flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-[0.92rem] text-white/60 transition hover:bg-white/5 hover:text-white aria-[current=true]:bg-white aria-[current=true]:text-ink"
            >
              {l}
              {n ? <span className="rounded-full bg-red px-2 py-0.5 font-mono text-[0.68rem] text-white">{n}</span> : null}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden space-y-3 text-[0.8rem] text-white/45 lg:block">
          <a href="/" target="_blank" className="block hover:text-white">
            View live site ↗
          </a>
          <div className="truncate">{email}</div>
          <form action={logoutAction}>
            <button className="hover:text-white">Sign out</button>
          </form>
        </div>
      </aside>

      <main className="p-5 md:p-10">
        {tab === "products" &&
          (editing !== null ? (
            <ProductEditor key={editing} product={editing === "new" ? null : products.find((p) => p.id === editing) ?? null} onDone={() => setEditing(null)} onCreated={(id) => setEditing(id)} />
          ) : (
            <>
              <Header title="Phones" sub="Everything on the shelf. Featured phones star in the spotlight section.">
                <Btn onClick={() => setEditing("new")}>Add a phone</Btn>
              </Header>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="mb-5 w-full max-w-sm rounded-full border border-ink/10 bg-white px-5 py-3 outline-none focus:border-blue" />
              <div className="grid gap-3">
                {shown.map((p) => (
                  <button key={p.id} onClick={() => setEditing(p.id)} className="group flex items-center gap-4 rounded-2xl bg-white p-3 pr-5 text-left ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-xl">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-mist">
                      {p.images[0] ? <Image src={`/img/${p.images[0]}`} alt="" fill sizes="64px" className="object-contain p-1" /> : <span className="grid size-full place-items-center text-[0.65rem] text-ink/40">no photo</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {p.brand} {p.name}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-1.5">
                        <span className={p.kind === "new" ? "badge-new" : "badge-renewed"}>{p.kind === "new" ? "New" : p.grade}</span>
                        {p.featured && <span className="badge-new !bg-ink !text-white">Featured</span>}
                        {!p.published && <span className="rounded-full bg-ink/10 px-2.5 py-1 font-mono text-[0.64rem] uppercase">Hidden</span>}
                        {p.stock === 0 && <span className="rounded-full bg-amber-100 px-2.5 py-1 font-mono text-[0.64rem] uppercase text-amber-800">Out of stock</span>}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block font-semibold">{inr(p.price)}</span>
                      <span className="text-[0.8rem] text-ink/45">{[p.ram, p.storage].filter(Boolean).join(" / ")}</span>
                    </span>
                  </button>
                ))}
                {!shown.length && <Empty>No phones yet. Add your first one — it appears on the site instantly.</Empty>}
              </div>
            </>
          ))}

        {tab === "enquiries" && <Enquiries list={enquiries} />}
        {tab === "settings" && <SettingsForm settings={settings} />}
        {tab === "account" && <Account email={email} />}
      </main>
    </div>
  );
}

function Header({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-[clamp(2.6rem,4vw,4rem)]">{title}</h1>
        {sub && <p className="mt-2 text-ink/55">{sub}</p>}
      </div>
      {children}
    </div>
  );
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-ink/15 p-12 text-center text-ink/50">{children}</div>;
}

function Enquiries({ list }: { list: Enquiry[] }) {
  const [pending, start] = useTransition();
  return (
    <>
      <Header title="Enquiries" sub="Callback requests from the website. Mark them done once you've called." />
      <div className={`grid gap-3 ${pending ? "opacity-60" : ""}`}>
        {list.map((e) => (
          <div key={e.id} className={`flex flex-wrap items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-ink/5 ${e.handled ? "opacity-55" : ""}`}>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <b className="font-medium">{e.name}</b>
                <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="text-blue">
                  {e.phone}
                </a>
                <a href={`https://wa.me/${e.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-[0.85rem] text-ink/50 hover:text-ink">
                  WhatsApp ↗
                </a>
                <span className="text-[0.8rem] text-ink/40">{new Date(e.created * 1000).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
              {e.product && <div className="mt-1 text-[0.9rem] text-ink/60">Interested in: {e.product}</div>}
              {e.message && <p className="mt-2 whitespace-pre-line text-[0.95rem]">{e.message}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => start(() => setHandled(e.id, !e.handled))} className="chip bg-white hover:bg-ink hover:text-white">
                {e.handled ? "Reopen" : "Mark done"}
              </button>
              <button onClick={() => confirm("Delete this enquiry?") && start(() => deleteEnquiry(e.id))} className="chip text-red hover:bg-red hover:text-white">
                Delete
              </button>
            </div>
          </div>
        ))}
        {!list.length && <Empty>No enquiries yet. They&apos;ll land here the moment someone asks for a callback.</Empty>}
      </div>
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
        className="grid max-w-3xl gap-3 md:grid-cols-2"
        action={(f) =>
          start(async () => {
            const r = await saveSettings(Object.fromEntries(f));
            setMsg(r.error ?? "Saved — the site is updated.");
          })
        }
      >
        {(Object.keys(SETTING_LABELS) as (keyof Settings)[]).map((k) => (
          <div key={k} className={`field ${long.has(k) || k === "hero_title" ? "md:col-span-2" : ""}`}>
            {long.has(k) ? (
              <textarea id={k} name={k} defaultValue={settings[k]} placeholder=" " maxLength={600} />
            ) : (
              <input id={k} name={k} defaultValue={settings[k]} placeholder=" " maxLength={600} />
            )}
            <label htmlFor={k}>{SETTING_LABELS[k]}</label>
          </div>
        ))}
        <div className="flex items-center gap-4 md:col-span-2">
          <Btn type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save settings"}
          </Btn>
          <span role="status" className="text-[0.9rem] text-ink/60">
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
        className="grid max-w-md gap-3"
        action={(f) =>
          start(async () => {
            const r = await changePassword(String(f.get("current")), String(f.get("next")));
            setMsg(r.error ?? "Password changed. Other devices were signed out.");
          })
        }
      >
        <div className="field">
          <input id="cur" name="current" type="password" required autoComplete="current-password" placeholder=" " />
          <label htmlFor="cur">Current password</label>
        </div>
        <div className="field">
          <input id="new" name="next" type="password" required minLength={10} autoComplete="new-password" placeholder=" " />
          <label htmlFor="new">New password (10+ characters)</label>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <Btn type="submit" disabled={pending}>
            Change password
          </Btn>
          <span role="status" className="text-[0.9rem] text-ink/60">
            {msg}
          </span>
        </div>
      </form>
      <form action={logoutAction} className="mt-10 lg:hidden">
        <Btn type="submit" variant="ghost">
          Sign out
        </Btn>
      </form>
    </>
  );
}
