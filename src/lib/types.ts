export type Grade = "Superb" | "Excellent" | "Good";

export type Product = {
  id: number;
  name: string;
  brand: string;
  kind: "new" | "renewed";
  grade: Grade | null;
  price: number;
  mrp: number | null;
  ram: string;
  storage: string;
  color: string;
  /** hex colour used for the phone's glow on the site */
  accent: string;
  tagline: string;
  description: string;
  specs: [string, string][];
  featured: boolean;
  published: boolean;
  stock: number;
  sort: number;
  images: number[];
};

export const DEFAULT_SETTINGS = {
  store_name: "The Mobile Store",
  hero_title: "Every phone has a story. Find yours.",
  hero_sub: "Brand-new flagships and Certified Renewed phones. Hand-checked, honestly priced, and waiting for you to hold in store.",
  phone: "+91 97325 54225",
  phone2: "+91 70011 65636",
  whatsapp: "919732554225",
  email: "themobilestoreegra6@gmail.com",
  address: "Digha More, SH-5, Egra, Purba Medinipur, West Bengal 721429",
  hours: "Mon–Sun · 10:00 AM – 9:30 PM",
  map_url: "https://www.google.com/maps/search/?api=1&query=The+Mobile+Store+Digha+More+Egra+West+Bengal+721429",
  instagram: "https://www.instagram.com/tmsegra/",
  facebook: "",
  youtube: "",
  years: "12",
  customers: "25000",
  warranty: "6-month",
};
export type Settings = typeof DEFAULT_SETTINGS;
export const SETTING_LABELS: Record<keyof Settings, string> = {
  store_name: "Store name",
  hero_title: "Hero headline",
  hero_sub: "Hero paragraph",
  phone: "Phone",
  phone2: "Second phone (optional)",
  whatsapp: "WhatsApp number (digits with country code)",
  email: "Email",
  address: "Address",
  hours: "Opening hours",
  map_url: "Google Maps link",
  instagram: "Instagram link",
  facebook: "Facebook page link",
  youtube: "YouTube channel link",
  years: "Years in business",
  customers: "Happy customers",
  warranty: "Warranty on renewed phones (e.g. 6-month)",
};

export type Site = { settings: Settings; products: Product[] };

export const GRADES: { name: Grade; line: string }[] = [
  { name: "Superb", line: "Looks and feels untouched. No visible marks, battery health 90%+." },
  { name: "Excellent", line: "Faint signs of love only you'd notice. Battery health 85%+." },
  { name: "Good", line: "Light, honest wear on the body. Screen and internals flawless." },
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
