"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState, useTransition } from "react";
import { deleteImage, deleteProduct, saveProduct, setCover, uploadImages } from "@/app/admin/actions";
import type { Product } from "@/lib/types";

const BLANK = { name: "", brand: "", kind: "new", grade: "Excellent", price: "", mrp: "", ram: "", storage: "", color: "", accent: "#2e5bff", tagline: "", description: "", featured: false, published: true, stock: "1", sort: "0" };
type Form = typeof BLANK;

/** Resize in the browser before upload: max 1800px WebP, which also drops EXIF/GPS. Keeps transparency. */
async function toWebp(file: File): Promise<File> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("encode"))), "image/webp", 0.86));
  const ok = blob.type === "image/webp" ? blob : await new Promise<Blob>((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.86));
  return new File([ok], file.name.replace(/\.\w+$/, ok.type === "image/webp" ? ".webp" : ".jpg"), { type: ok.type });
}

export function ProductEditor({ product, onDone, onCreated }: { product: Product | null; onDone: () => void; onCreated: (id: number) => void }) {
  const [f, setF] = useState<Form>(() =>
    product
      ? { ...BLANK, ...product, grade: product.grade ?? "Excellent", price: String(product.price), mrp: product.mrp?.toString() ?? "", accent: product.accent || BLANK.accent, stock: String(product.stock), sort: String(product.sort) }
      : BLANK,
  );
  const [specs, setSpecs] = useState<[string, string][]>(product?.specs.length ? product.specs : [["Display", ""], ["Processor", ""], ["Camera", ""], ["Battery", ""]]);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const file = useRef<HTMLInputElement>(null);
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const save = () =>
    start(async () => {
      const r = await saveProduct(product?.id ?? null, { ...f, specs });
      if (r.error) return setMsg(r.error);
      setMsg(product ? "Saved. Live on the site." : "Created. Now add photos.");
      if (!product && r.id) onCreated(r.id);
    });

  const upload = (files: FileList | null) => {
    if (!product || !files?.length) return;
    const list = [...files];
    start(async () => {
      for (const [i, x] of list.entries()) {
        setMsg(`Uploading ${i + 1} of ${list.length}…`);
        let out: File;
        try {
          out = await toWebp(x);
        } catch {
          return setMsg(`${x.name} couldn't be read. Use JPG, PNG or WebP.`);
        }
        const fd = new FormData();
        fd.append("files", out);
        const r = await uploadImages(product.id, fd);
        if (r.error) return setMsg(r.error);
      }
      setMsg("Photos added.");
      if (file.current) file.current.value = "";
    });
  };

  const input = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      <span>{label}</span>
      <input value={String(f[k])} onChange={set(k)} {...props} />
    </label>
  );

  return (
    <div className="max-w-5xl">
      <button onClick={onDone} className="mb-6 text-[0.9rem] text-stone hover:text-ink">
        ← All phones
      </button>
      <h1 className="t-display mb-8 text-[2.6rem]">{product ? `${product.brand} ${product.name}` : "New phone"}</h1>

      <form
        className="grid gap-10 lg:grid-cols-[1.3fr_1fr]"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="grid content-start gap-4">
          <div className="flex gap-6 border-b border-ink/10 pb-3 text-[0.95rem]" role="group" aria-label="Condition">
            {(["new", "renewed"] as const).map((k) => (
              <button type="button" key={k} aria-pressed={f.kind === k} onClick={() => setF({ ...f, kind: k })} className={`opacity-40 transition-opacity aria-pressed:opacity-100 ${k === "new" ? "dot-new" : "dot-renewed"}`}>
                {k === "new" ? "Brand new" : "Certified Renewed"}
              </button>
            ))}
          </div>
          {f.kind === "renewed" && (
            <label className="field">
              <span>Condition grade</span>
              <select value={f.grade} onChange={set("grade")}>
                <option>Superb</option>
                <option>Excellent</option>
                <option>Good</option>
              </select>
            </label>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {input("brand", "Brand", { required: true, maxLength: 60 })}
            {input("name", "Model", { required: true, maxLength: 120 })}
            {input("price", "Price (₹)", { required: true, inputMode: "numeric", pattern: "\\d*" })}
            {input("mrp", "MRP / original price (₹, optional)", { inputMode: "numeric", pattern: "\\d*" })}
            {input("ram", "RAM", { maxLength: 30, placeholder: "8 GB" })}
            {input("storage", "Storage", { maxLength: 30, placeholder: "256 GB" })}
            {input("color", "Colour", { maxLength: 40 })}
            {input("stock", "Units in stock", { inputMode: "numeric", pattern: "\\d*" })}
          </div>
          {input("tagline", "One-line tagline", { maxLength: 160 })}
          <label className="field">
            <span>Description</span>
            <textarea value={f.description} onChange={set("description")} maxLength={3000} />
          </label>

          <fieldset className="mt-2">
            <legend className="t-label mb-3 text-stone">Specifications</legend>
            <div className="grid gap-2">
              {specs.map(([k, v], i) => (
                <div key={i} className="flex gap-2">
                  <span className="field w-1/3"><input aria-label="Spec name" value={k} onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [e.target.value, s[1]] : s)))} placeholder="Label" /></span>
                  <span className="field flex-1"><input aria-label="Spec value" value={v} onChange={(e) => setSpecs(specs.map((s, j) => (j === i ? [s[0], e.target.value] : s)))} placeholder="Value" /></span>
                  <button type="button" aria-label="Remove spec" onClick={() => setSpecs(specs.filter((_, j) => j !== i))} className="px-2 text-stone hover:text-red">
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setSpecs([...specs, ["", ""]])} className="mt-3 text-[0.9rem] underline underline-offset-4">
              Add a spec
            </button>
          </fieldset>
        </div>

        <div className="grid content-start gap-8">
          <div>
            <p className="t-label mb-3 text-stone">Photos</p>
            {product ? (
              <>
                <div className="grid grid-cols-3 gap-1.5">
                  {product.images.map((id, i) => (
                    <div key={id} className="group relative aspect-square bg-bone">
                      <img src={`/img/${id}`} alt="" className="size-full object-contain p-2 mix-blend-multiply" />
                      {i === 0 && <span className="t-label absolute left-1.5 top-1.5">Cover</span>}
                      <div className="absolute inset-x-1 bottom-1 flex justify-between opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                        {i > 0 && (
                          <button type="button" onClick={() => start(() => setCover(id))} className="bg-paper px-1.5 py-0.5 text-[0.68rem]">
                            Make cover
                          </button>
                        )}
                        <button type="button" onClick={() => confirm("Delete this photo?") && start(() => deleteImage(id))} className="ml-auto bg-red px-1.5 py-0.5 text-[0.68rem] text-white">
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                  <label className="grid aspect-square cursor-pointer place-items-center border border-dashed border-ink/25 text-center text-[0.8rem] text-stone transition-colors hover:border-ink hover:text-ink">
                    + Add photos
                    <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => upload(e.target.files)} />
                  </label>
                </div>
                <p className="mt-3 text-[0.78rem] leading-relaxed text-stone">Shoot on a plain white background or upload transparent PNGs: the site melts the background away. Up to 12 photos; the first is the cover.</p>
              </>
            ) : (
              <p className="text-[0.9rem] text-stone">Save the phone first, then add photos.</p>
            )}
          </div>

          <div className="grid gap-3 border-t border-ink/10 pt-5 text-[0.92rem]">
            <Toggle checked={f.featured} onChange={set("featured")} label="Feature in the spotlight and hero" />
            <Toggle checked={f.published} onChange={set("published")} label="Visible on the website" />
            {input("sort", "Display order (lower comes first)", { inputMode: "numeric", pattern: "\\d*" })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="pill pill-ink">
              {pending ? "Saving…" : product ? "Save changes" : "Create phone"}
            </button>
            {product && (
              <button type="button" onClick={() => confirm(`Delete ${product.name} and all its photos? This can't be undone.`) && start(async () => (await deleteProduct(product.id), onDone()))} className="pill text-red hover:bg-red/10">
                Delete phone
              </button>
            )}
          </div>
          <p role="status" className="min-h-6 text-[0.9rem] text-stone">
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
      <span className="relative h-6 w-10 rounded-full bg-ink/15 transition-colors peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-1 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
    </label>
  );
}
