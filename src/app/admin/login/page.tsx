import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in · Store admin", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-ink p-5 text-paper">
      <LoginForm />
    </main>
  );
}
