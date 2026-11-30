"use client";

import { useState } from "react";
import type { Product, Site } from "@/lib/types";
import { Drawer } from "./Drawer";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { Preloader } from "./Preloader";
import { Renewed } from "./Renewed";
import { Shell } from "./Shell";
import { Shelf } from "./Shelf";
import { Showcase } from "./Showcase";
import { Spotlight } from "./Spotlight";
import { Visit } from "./Visit";

export function Experience({ site }: { site: Site }) {
  const { settings: s, products } = site;
  const [open, setOpen] = useState<Product | null>(null);
  const featured = products.filter((p) => p.featured);

  return (
    <Shell>
      <Preloader name={s.store_name} />
      <Nav name={s.store_name} />
      <main>
        <Showcase s={s} products={products} />
        <Spotlight products={featured.length ? featured : products.slice(0, 6)} onOpen={setOpen} />
        <Shelf products={products} onOpen={setOpen} />
        <Renewed warranty={s.warranty} />
        <Faq s={s} />
        <Visit s={s} products={products} />
      </main>
      <Footer s={s} />
      <Drawer p={open} s={s} onClose={() => setOpen(null)} />
    </Shell>
  );
}
