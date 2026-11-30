"use client";

import { useState } from "react";
import type { Product, Site } from "@/lib/types";
import { Brands } from "./Brands";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Nav } from "./Nav";
import { ProductSheet } from "./ProductSheet";
import { Renewed } from "./Renewed";
import { Shell } from "./Shell";
import { Shelf } from "./Shelf";
import { Spotlight } from "./Spotlight";
import { Story } from "./Story";
import { Visit } from "./Visit";

export function Experience({ site }: { site: Site }) {
  const { settings: s, products } = site;
  const [open, setOpen] = useState<Product | null>(null);
  const brands = [...new Set(products.map((p) => p.brand))];
  const featured = products.filter((p) => p.featured);

  return (
    <Shell name={s.store_name}>
      <Nav name={s.store_name} />
      <main>
        <Hero s={s} brands={brands.length} />
        <Story name={s.store_name} brands={brands} />
        <Spotlight products={featured.length ? featured : products.slice(0, 6)} onOpen={setOpen} />
        <Brands brands={brands} />
        <Shelf products={products} brands={brands} onOpen={setOpen} />
        <Renewed warranty={s.warranty} />
        <Visit s={s} products={products} />
      </main>
      <Footer s={s} />
      <ProductSheet p={open} s={s} onClose={() => setOpen(null)} />
    </Shell>
  );
}
