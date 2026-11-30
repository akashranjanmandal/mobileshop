"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { deleteImage, deleteProduct, saveProduct, setCover, uploadImages } from "@/app/admin/actions";
import { Btn } from "@/components/site/ui";
import type { Product } from "@/lib/types";

const BLANK = { name: "", brand: "", kind: "new", grade: "Excellent", price: "", mrp: "", ram: "", storage: "", color: "", accent: "#2a4bff", tagline: "", description: "", featured: false, published: true, stock: "1", sort: "0" };

export function ProductEditor({ product, onDone, onCreated }: { product: Product | null; onDone: () => void; onCreated: (id: number) => void }) {
  const [f, setF] = useState(() =>
    product ? { ...BLANK, ...product, grade: product.grade ?? "Excellent", price: String(product.price), mrp: product.mrp?.toString() ?? "", accent: product.accent || "#2a4bff", stock: String(product.stock), sort: String(product.sort) } : BLANK,
  );
  const [specs, setSpecs] = useState<[string, string][]>(product?.specs.length ? product.specs : [["Display", ""], ["Processor", ""], ["Camera", ""], ["Battery", ""]]);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const file = useRef<HTMLInputElement>(null);
  const set = (k: keyof typeof BLANK) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const save = () =>
    start(async () => {
      const r = await saveProduct(product?.id ?? null, { ...f, specs });
      if (r.error) return setMsg(r.error);
      setMsg(product ? "Saved — live on the site." : "Created. Now add photos.");
      if (!product && r.id) onCreated(r.id);
    });

  const upload = (files: FileList | null) => {
    if (!product || !files?.length) return;
    const list = [...files];
    start(async () => {
      // one request per photo keeps each under the server-action body limit
      for (const [i, x] of list.entries()) {
        setMsg(`Uploading ${i + 1} of ${list.length}…`);
        const fd = new FormData();
        fd.append("files", x);
        const r = await uploadImages(product.id, fd);
        if (r.error) return setMsg(r.error);
      }
      setMsg("Photos added.");
      if (file.current) file.current.value = "";
    });
  };

  const field = (k: keyof typeof BLANK, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <input id={k} value={String(f[k])} onChange={set(k)} placeholder=" " {...props} />
      <label htmlFor={k}>{label}</label>
    </div>
  );

  return (
    <div className="max-w-5xl">
      <button onClick={onDone} className="mb-6 text-[0.9rem] text-ink/55 hover:text-ink">
        ← All phones
      </button>
      <h1 className="display mb-8 text-[clamp(2.4rem,4vw,4rem)]">{product ? `${product.brand} ${product.name}` : "A new phone"}</h1>

      <form
        className="grid gap-8 lg:grid-cols-[1.3fr_1fr]"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="grid content-start gap-3">
          <div className="flex gap-1 rounded-full bg-ink/5 p-1">
            {(["new", "renewed"] as const).map((k) => (
              <button type="button" key={k} aria-pressed={f.kind === k} onClick={() => setF({ ...f, kind: k })} className="flex-1 rounded-full py-2.5 text-[0.9rem] font-medium transition aria-pressed:bg-ink aria-pressed:text-white">
                {k === "new" ? "Brand New" : "Certified Renewed"}
              </button>
            ))}
          </div>
          {f.kind === "renewed" && (
            <div className="field">
              <select id="grade" value={f.grade} onChange={set("grade")}>
                <option>Superb</option>
                <option>Excellent</option>
                <option>Good</option>
              </select>
              <label htmlFor="grade">Condition grade</label>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {field("brand", "Brand", { required: true, maxLength: 60})}
            {field("name", "Model name", { required: true, maxLength: 120 })}
            {field("price", "Price (₹)", { required: true, inputMode: "numeric", pattern: "\\d*" })}
            {field("mrp", "MRP / original price (₹, optional)", { inputMode: "numeric", pattern: "\\d*" })}
            {field("ram", "RAM (e.g. 8 GB)", { maxLength: 30 })}
            {field("storage", "Storage (e.g. 256 GB)", { maxLength: 30 })}
            {field("color", "Colour", { maxLength: 40 })}
            {field("stock", "Units in stock", { inputMode: "numeric", pattern: "\\d*" })}
          </div>
          {field("tagline", "One-line tagline", { maxLength: 160 })}
          <div className="field">
            <textarea id="description" value={f.description} onChange={set("description")} placeholder=" " maxLength={3000} />
            <label htmlFor="description">Description</label>
          </div>

          <fieldset className="rounded-2xl bg-white p-4 ring-1 ring-ink/5">
            <legend className="eyebrow px-2 text-ink/50">Specifications</legend>
            <div className="grid gap-2">
              {specs.map(([k, v], i) => (
                <div key={i} className="flex gap-2">
                  <input aria-label="Spec name" value={k} onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [e.target.value, s[1]] : s)))} placeholder="Label" className="w-1/3 rounded-xl border border-ink/10 px-3 py-2.5 outline-none focus:border-blue" />
                  <input aria-label="Spec value" value={v} onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [s[0], e.target.value] : s)))} placeholder="Value" className="flex-1 rounded-xl border border-ink/10 px-3 py-2.5 outline-none focus:border-blue" />
                  <button type="button" aria-label="Remove spec" onClick={() => setSpecs(specs.filter((_, j) => j !== i))} className="px-2 text-ink/40 hover:text-red">
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSpecs([...specs, ["", ""]])} className="mt-3 text-[0.9rem] text-blue">
              + Add a spec
            </button>
          </fieldset>
        </div>

        <div className="grid content-start gap-4">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-ink/5">
            <div className="eyebrow mb-4 text-ink/50">Photos</div>
            {product ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {product.images.map((id, i) => (
                    <div key={id} className="group relative aspect-square overflow-hidden rounded-xl bg-mist">
                      <Image src={`/img/${id}`} alt="" fill sizes="150px" className="object-contain p-1" />
                      {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink px-2 py-0.5 text-[0.6rem] text-white">Cover</span>}
                      <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                        {i > 0 && (
                          <button type="button" onClick={() => start(() => setCover(id))} className="rounded-full bg-white px-2 py-1 text-[0.65rem] shadow">
                            Make cover
                          </button>
                        )}
                        <button type="button" onClick={() => confirm("Delete this photo?") && start(() => deleteImage(id))} className="ml-auto rounded-full bg-red px-2 py-1 text-[0.65rem] text-white shadow">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-ink/15 text-center text-[0.8rem] text-ink/50 transition hover:border-blue hover:text-blue">
                    <span>
                      + Add
                      <br />
                      photos
                    </span>
                    <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
                  </label>
                </div>
                <p className="mt-3 text-[0.78rem] text-ink/45">Up to 12 photos, 8 MB each. Transparent PNGs look most magical. Photos are optimised and stripped of location data automatically.</p>
              </>
            ) : (
              <p className="text-[0.9rem] text-ink/50">Save the phone first, then add photos.</p>
            )}
          </div>

          <div className="grid gap-3 rounded-2xl bg-white p-5 ring-1 ring-ink/5">
            <label className="flex items-center justify-between gap-3">
              <span>
                Glow colour
                <span className="block text-[0.78rem] text-ink/45">The light behind the phone on the site</span>
              </span>
              <input type="color" value={f.accent} onChange={set("accent")} className="size-11 cursor-pointer rounded-full border-0 bg-transparent" />
            </label>
            <Toggle checked={f.featured} onChange={set("featured")} label="Feature in the spotlight" />
            <Toggle checked={f.published} onChange={set("published")} label="Visible on the website" />
            {field("sort", "Display order (lower comes first)", { inputMode: "numeric", pattern: "\\d*" })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Btn type="submit" disabled={pending}>
              {pending ? "Saving…" : product ? "Save changes" : "Create phone"}
            </Btn>
            {product && (
              <button
                type="button"
                onClick={() => confirm(`Delete ${product.name} and all its photos? This can't be undone.`) && start(async () => (await deleteProduct(product.id), onDone()))}
                className="chip text-red hover:bg-red hover:text-white"
              >
                Delete phone
              </button>
            )}
          </div>
          <p role="status" className="min-h-6 text-[0.9rem] text-ink/60">
            {msg}
          </p>
        </div>
      </form>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: React.ChangeEventHandler<HTMLInputElement>; label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3">
      {label}
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="relative h-7 w-12 rounded-full bg-ink/15 transition peer-checked:bg-blue peer-focus-visible:ring-2 peer-focus-visible:ring-blue after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}
