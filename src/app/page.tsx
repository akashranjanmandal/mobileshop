import type { Metadata } from "next";
import { Experience } from "@/components/site/Experience";
import { getSite } from "@/lib/db";

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getSite();
  return {
    title: `${s.store_name} — New & Certified Renewed phones`,
    description: s.hero_sub,
    openGraph: { title: s.store_name, description: s.hero_sub, type: "website" },
  };
}

export default async function Home() {
  return <Experience site={await getSite()} />;
}
