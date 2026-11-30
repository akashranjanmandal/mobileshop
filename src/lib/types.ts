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
  store_name: "Halo Mobiles",
  hero_title: "Every phone has a *story.* Find yours.",
  hero_sub: "Brand-new flagships and Certified Renewed phones — hand-checked, honestly priced, waiting for you to hold in store.",
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "hello@example.com",
  address: "12 Market Road, Your City",
  hours: "Mon–Sun · 10:00 AM – 9:30 PM",
  map_url: "https://maps.google.com",
  instagram: "",
  years: "12",
  customers: "25000",
  warranty: "6-month",
};
export type Settings = typeof DEFAULT_SETTINGS;
export const SETTING_LABELS: Record<keyof Settings, string> = {
  store_name: "Store name",
  hero_title: "Hero headline (wrap a word in *stars* for the gradient)",
  hero_sub: "Hero paragraph",
  phone: "Phone (display)",
  whatsapp: "WhatsApp number (digits with country code)",
  email: "Email",
  address: "Address",
  hours: "Opening hours",
  map_url: "Google Maps link",
  instagram: "Instagram link",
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
