/* eslint-disable @next/next/no-img-element */
import type { Product } from "@/lib/types";

/** Product photo on a bone ground. multiply melts a white studio background into the ground. */
export function Photo({ p, i = 0, className = "", eager }: { p: Product; i?: number; className?: string; eager?: boolean }) {
  const id = p.images[i];
  if (!id)
    return (
      <div className={`grid place-items-center text-center ${className}`}>
        <div>
          <p className="t-display text-[clamp(2rem,4vw,4rem)] text-ink/15">{p.brand}</p>
          <p className="t-label mt-2 text-ink/30">Photo coming soon</p>
        </div>
      </div>
    );
  return (
    <img
      src={`/img/${id}`}
      alt={i ? "" : `${p.brand} ${p.name}${p.color ? `, ${p.color}` : ""}`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`object-contain mix-blend-multiply ${className}`}
    />
  );
}
