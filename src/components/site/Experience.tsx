"use client";

import { useState } from "react";
import type { Product, Site } from "@/lib/types";
import { Drawer } from "./Drawer";
import { Faq } from "./Faq";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { Renewed } from "./Renewed";
import { Shell } from "./Shell";
import { Shelf } from "./Shelf";
import { Spotlight } from "./Spotlight";
import { Story } from "./Story";
import { Visit } from "./Visit";

export function Experience({ site }: { site: Site }) {
  const { settings: s, products } = site;
  const [open, setOpen] = useState<Product | null>(null);
  const featured = products.filter((p) => p.featured);
  const withPhoto = (featured.length ? featured : products).filter((p) => p.images.length);

  return (
    <Shell>
      <Nav name={s.store_name} />
      <main>
        <Hero s={s} image={withPhoto[0]?.images[0]} />
        <Story products={products} image={(withPhoto[1] ?? withPhoto[0])?.images[0]} warranty={s.warranty} />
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
