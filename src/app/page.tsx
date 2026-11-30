import type { Metadata } from "next";
import { cache } from "react";
import { Experience } from "@/components/site/Experience";
import { getSite } from "@/lib/db";

// prices and stock change all day; read Turso on every request
export const dynamic = "force-dynamic";

const site = cache(getSite);

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await site();
  return {
    title: `${s.store_name} — New & Certified Renewed phones`,
    description: s.hero_sub,
    openGraph: { title: s.store_name, description: s.hero_sub, type: "website" },
  };
}

export default async function Home() {
  return <Experience site={await site()} />;
}
