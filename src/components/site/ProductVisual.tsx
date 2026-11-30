import Image from "next/image";
import type { Product } from "@/lib/types";
import { Phone } from "./Phone";

/** The product's cover photo, or a CSS phone in its accent colour until a photo is uploaded. */
export function ProductVisual({ p, sizes, priority, className = "" }: { p: Product; sizes: string; priority?: boolean; className?: string }) {
  if (p.images[0])
    return (
      <Image
        src={`/img/${p.images[0]}`}
        alt={`${p.name}${p.color ? " in " + p.color : ""}`}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-contain drop-shadow-[0_30px_40px_rgba(9,13,43,0.25)] ${className}`}
      />
    );
  return (
    <div className={`absolute inset-0 grid place-items-center [perspective:900px] ${className}`}>
      <div className="text-[clamp(6px,0.55vw,18px)]">
        <Phone accent={p.accent || (p.kind === "renewed" ? "#ff2d4f" : "#2a4bff")} className="[transform:rotateY(200deg)_rotateZ(-6deg)]" />
      </div>
    </div>
  );
}
